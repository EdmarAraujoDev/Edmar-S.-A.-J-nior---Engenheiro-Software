import type { Express, Request, Response } from 'express';
import { createApp } from '../server/src/app.js';
import { ensureAdminUser } from '../server/src/auth/auth.js';
import { createDatabase } from '../server/src/db/database.js';

let appPromise: Promise<Express> | undefined;

async function initializeApp(): Promise<Express> {
  if (!process.env.DATABASE_URL?.trim()) {
    console.warn(
      '[Vercel API] DATABASE_URL não definida. Executando com SQLite temporário (/tmp). Configure DATABASE_URL (PostgreSQL) para persistência permanente.'
    );
  }

  const db = await createDatabase();
  const { app, repo } = createApp(db);
  await repo.seedIfEmpty();
  await ensureAdminUser(db);
  return app;
}

async function getApp(): Promise<Express> {
  if (!appPromise) {
    appPromise = initializeApp();
  }

  try {
    return await appPromise;
  } catch (error) {
    appPromise = undefined;
    throw error;
  }
}

export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    const app = await getApp();
    if (req.url && !req.url.startsWith('/api/')) {
      req.url = `/api${req.url.startsWith('/') ? '' : '/'}${req.url}`;
    }

    await new Promise<void>((resolve) => {
      res.on('finish', resolve);
      res.on('close', resolve);
      app(req, res);
    });
  } catch (error) {
    console.error('Failed to initialize Vercel API:', error);
    if (!res.headersSent) {
      res.status(500).json({
        error: 'A API não conseguiu iniciar. Verifique a configuração do banco e as variáveis de ambiente.',
      });
    }
  }
}
