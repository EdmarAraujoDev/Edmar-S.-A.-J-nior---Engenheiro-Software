import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express, type Request, type Response } from 'express';
import helmet from 'helmet';
import multer from 'multer';
import { del, put } from '@vercel/blob';
import { z } from 'zod';
import {
  clearAuthCookie,
  extractAuthUser,
  hashPassword,
  requireAuth,
  setAuthCookie,
  signToken,
  verifyPassword,
  type AuthenticatedRequest,
} from './auth/auth.js';
import type { DbAdapter } from './db/database.js';
import { PortfolioRepository } from './db/repository.js';
import {
  achievementSchema,
  changePasswordSchema,
  courseSchema,
  educationSchema,
  experienceSchema,
  loginSchema,
  pillarSchema,
  profileSchema,
  projectSchema,
  roadmapSchema,
  taskSchema,
  technologySchema,
} from './validation.js';

interface CrudConfig<T extends { id: string }> {
  route: string;
  table: string;
  entityType: string;
  label: string;
  schema: z.ZodType<T, z.ZodTypeDef, unknown>;
  list: () => Promise<T[]>;
  upsert: (item: T) => Promise<T>;
}

const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'application/pdf',
]);

export function createApp(db: DbAdapter, uploadsDir?: string): { app: Express; repo: PortfolioRepository } {
  const app = express();
  const repo = new PortfolioRepository(db);
  const isVercel = Boolean(process.env.VERCEL);

  const resolvedUploadsDir = uploadsDir || path.resolve(process.cwd(), 'server', 'uploads');
  if (!isVercel && !fs.existsSync(resolvedUploadsDir)) {
    fs.mkdirSync(resolvedUploadsDir, { recursive: true });
  }

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
    })
  );
  app.use(
    cors({
      origin: true,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(cookieParser());
  if (!isVercel) {
    app.use('/uploads', express.static(resolvedUploadsDir));
  }

  // Upload setup
  const storage = isVercel
    ? multer.memoryStorage()
    : multer.diskStorage({
        destination: (_req, _file, cb) => cb(null, resolvedUploadsDir),
        filename: (_req, file, cb) => {
          const ext = path.extname(file.originalname).toLowerCase();
          const safeName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
          cb(null, safeName);
        },
      });

  const upload = multer({
    storage,
    limits: { fileSize: isVercel ? 4 * 1024 * 1024 : 10 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error('Formato de arquivo não permitido. Use PNG, JPG, WEBP, GIF ou PDF.'));
      }
    },
  });

  // Rate limit simple map for login attempts
  const failedLogins = new Map<string, { count: number; lockedUntil: number }>();

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', dialect: db.dialect, timestamp: new Date().toISOString() });
  });

  // Auth routes
  app.get('/api/auth/me', (req, res) => {
    const user = extractAuthUser(req);
    res.json({ authenticated: Boolean(user), user });
  });

  app.post('/api/auth/login', async (req, res) => {
    const clientIp = req.ip || 'local';
    const record = failedLogins.get(clientIp);
    if (record && record.lockedUntil > Date.now()) {
      res.status(429).json({ error: 'Muitas tentativas inválidas. Tente novamente em instantes.' });
      return;
    }

    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dados inválidos.' });
      return;
    }

    const userRow = await db.get<{ id: string; username: string; password_hash: string }>(
      'SELECT id, username, password_hash FROM admin_users WHERE username = ?',
      [parsed.data.username]
    );

    if (!userRow || !verifyPassword(parsed.data.password, userRow.password_hash)) {
      const current = failedLogins.get(clientIp) || { count: 0, lockedUntil: 0 };
      const nextCount = current.count + 1;
      failedLogins.set(clientIp, {
        count: nextCount,
        lockedUntil: nextCount >= 5 ? Date.now() + 60_000 : 0,
      });
      res.status(401).json({ error: 'Usuário ou senha inválidos.' });
      return;
    }

    failedLogins.delete(clientIp);
    const token = signToken({ sub: userRow.id, username: userRow.username });
    setAuthCookie(res, token);
    res.json({ authenticated: true, user: { id: userRow.id, username: userRow.username } });
  });

  app.post('/api/auth/logout', (_req, res) => {
    clearAuthCookie(res);
    res.json({ ok: true });
  });

  app.post('/api/auth/change-password', requireAuth, async (req: AuthenticatedRequest, res) => {
    const parsed = changePasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dados inválidos.' });
      return;
    }
    const userRow = await db.get<{ id: string; password_hash: string }>(
      'SELECT id, password_hash FROM admin_users WHERE id = ?',
      [req.adminUser!.id]
    );
    if (!userRow || !verifyPassword(parsed.data.currentPassword, userRow.password_hash)) {
      res.status(400).json({ error: 'Senha atual incorreta.' });
      return;
    }
    await db.execute('UPDATE admin_users SET password_hash = ? WHERE id = ?', [
      hashPassword(parsed.data.newPassword),
      userRow.id,
    ]);
    await repo.logActivity('auth', userRow.id, 'update', 'Senha administrativa alterada');
    res.json({ ok: true });
  });

  // Full portfolio snapshot (public)
  app.get('/api/portfolio', async (_req, res) => {
    const data = await repo.getFullPortfolio();
    res.json(data);
  });

  // Profile update (admin)
  app.put('/api/profile', requireAuth, async (req, res) => {
    const parsed = profileSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dados de perfil inválidos.' });
      return;
    }
    const updated = await repo.updateProfile(parsed.data);
    res.json(updated);
  });

  // Activity logs
  app.get('/api/activity-logs', async (req, res) => {
    const limit = Math.min(Number(req.query.limit) || 50, 200);
    const logs = await repo.listActivityLogs(limit);
    res.json(logs);
  });

  // Media uploads (admin)
  app.get('/api/media', requireAuth, async (_req, res) => {
    const assets = await repo.listMediaAssets();
    res.json(assets);
  });

  app.post('/api/upload', requireAuth, (req: Request, res: Response) => {
    upload.single('file')(req, res, async (err) => {
      if (err) {
        res.status(400).json({ error: err instanceof Error ? err.message : 'Erro no upload.' });
        return;
      }
      if (!req.file) {
        res.status(400).json({ error: 'Nenhum arquivo enviado.' });
        return;
      }
      if (isVercel && !process.env.BLOB_READ_WRITE_TOKEN?.trim()) {
        res.status(400).json({
          error: 'Configure BLOB_READ_WRITE_TOKEN na Vercel para enviar arquivos em produção.',
        });
        return;
      }
      const category = typeof req.body?.category === 'string' ? req.body.category : 'general';
      try {
        const ext = path.extname(req.file.originalname).toLowerCase();
        const filename = isVercel
          ? `portfolio/${Date.now()}-${crypto.randomUUID()}${ext}`
          : req.file.filename;
        const blob = isVercel
          ? await put(filename, req.file.buffer, {
              access: 'public',
              addRandomSuffix: true,
              contentType: req.file.mimetype,
            })
          : null;
        const asset = await repo.addMediaAsset({
          id: `media-${crypto.randomUUID()}`,
          filename: blob?.pathname || filename,
          originalName: req.file.originalname,
          mimeType: req.file.mimetype,
          sizeBytes: req.file.size,
          url: blob?.url || `/uploads/${filename}`,
          category,
          createdAt: new Date().toISOString(),
        });
        res.status(201).json(asset);
      } catch (error) {
        console.error('Failed to store uploaded media:', error);
        res.status(500).json({ error: 'Não foi possível salvar o arquivo. Verifique a configuração do armazenamento.' });
      }
    });
  });

  app.delete('/api/media/:id', requireAuth, async (req, res) => {
    const removed = await repo.deleteMediaAsset(String(req.params.id));
    if (!removed) {
      res.status(404).json({ error: 'Arquivo não encontrado.' });
      return;
    }
    if (isVercel) {
      try {
        await del(removed.url);
      } catch (error) {
        console.error('Failed to delete media from Vercel Blob:', error);
        res.status(500).json({ error: 'O registro foi removido, mas não foi possível apagar o arquivo do armazenamento.' });
        return;
      }
    } else {
      const filePath = path.join(resolvedUploadsDir, path.basename(removed.filename));
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    res.json({ ok: true });
  });

  // Generic CRUD builder for portfolio entities
  function registerCrud<T extends { id: string }>(cfg: CrudConfig<T>) {
    app.get(`/api/${cfg.route}`, async (_req, res) => {
      const items = await cfg.list();
      res.json(items);
    });

    app.post(`/api/${cfg.route}`, requireAuth, async (req, res) => {
      const bodyWithId = {
        ...req.body,
        id: typeof req.body?.id === 'string' && req.body.id.trim() ? req.body.id.trim() : `${cfg.entityType}-${crypto.randomUUID().slice(0, 8)}`,
      };
      const parsed = cfg.schema.safeParse(bodyWithId);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dados inválidos.' });
        return;
      }
      const saved = await cfg.upsert(parsed.data);
      res.status(201).json(saved);
    });

    app.put(`/api/${cfg.route}/:id`, requireAuth, async (req, res) => {
      const bodyWithId = { ...req.body, id: String(req.params.id) };
      const parsed = cfg.schema.safeParse(bodyWithId);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dados inválidos.' });
        return;
      }
      const saved = await cfg.upsert(parsed.data);
      res.json(saved);
    });

    app.delete(`/api/${cfg.route}/:id`, requireAuth, async (req, res) => {
      await repo.deleteById(cfg.table, cfg.entityType, String(req.params.id), cfg.label);
      res.json({ ok: true });
    });
  }

  registerCrud({
    route: 'education',
    table: 'education',
    entityType: 'education',
    label: 'Formação acadêmica',
    schema: educationSchema,
    list: () => repo.listEducation(),
    upsert: (item) => repo.upsertEducation(item),
  });

  registerCrud({
    route: 'experiences',
    table: 'experiences',
    entityType: 'experience',
    label: 'Experiência profissional',
    schema: experienceSchema,
    list: () => repo.listExperiences(),
    upsert: (item) => repo.upsertExperience(item),
  });

  registerCrud({
    route: 'projects',
    table: 'projects',
    entityType: 'project',
    label: 'Projeto',
    schema: projectSchema,
    list: () => repo.listProjects(),
    upsert: (item) => repo.upsertProject(item),
  });

  registerCrud({
    route: 'technologies',
    table: 'technologies',
    entityType: 'technology',
    label: 'Tecnologia',
    schema: technologySchema,
    list: () => repo.listTechnologies(),
    upsert: (item) => repo.upsertTechnology(item),
  });

  registerCrud({
    route: 'courses',
    table: 'courses',
    entityType: 'course',
    label: 'Curso / Formação',
    schema: courseSchema,
    list: () => repo.listCourses(),
    upsert: (item) => repo.upsertCourse(item),
  });

  registerCrud({
    route: 'roadmap',
    table: 'roadmap_phases',
    entityType: 'roadmap',
    label: 'Fase do Career Roadmap',
    schema: roadmapSchema,
    list: () => repo.listRoadmapPhases(),
    upsert: (item) => repo.upsertRoadmapPhase(item),
  });

  registerCrud({
    route: 'pillars',
    table: 'pillars',
    entityType: 'pillar',
    label: 'Pilar de desenvolvimento',
    schema: pillarSchema,
    list: () => repo.listPillars(),
    upsert: (item) => repo.upsertPillar(item),
  });

  registerCrud({
    route: 'tasks',
    table: 'workspace_tasks',
    entityType: 'task',
    label: 'Tarefa',
    schema: taskSchema,
    list: () => repo.listTasks(),
    upsert: (item) => repo.upsertTask(item),
  });

  registerCrud({
    route: 'achievements',
    table: 'achievements',
    entityType: 'achievement',
    label: 'Conquista',
    schema: achievementSchema,
    list: () => repo.listAchievements(),
    upsert: (item) => repo.upsertAchievement(item),
  });

  // Serve static frontend in production (outside Vercel CDN)
  const distDir = path.resolve(process.cwd(), 'dist');
  if (!isVercel && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.use((err: unknown, _req: Request, res: Response, _next: express.NextFunction) => {
    console.error('Unhandled API error:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Erro interno no servidor.' });
    }
  });

  return { app, repo };
}
