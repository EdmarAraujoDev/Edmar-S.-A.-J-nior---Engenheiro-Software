import type { Express, Request, Response } from 'express';
import { createApp } from '../server/src/app.js';
import { ensureAdminUser } from '../server/src/auth/auth.js';
import { createDatabase } from '../server/src/db/database.js';

let appPromise: Promise<Express> | undefined;

async function initializeApp(): Promise<Express> {
  const requiredVariables = [
    'DATABASE_URL',
    'JWT_SECRET',
    'ADMIN_USERNAME',
    'ADMIN_PASSWORD',
    'BLOB_READ_WRITE_TOKEN',
  ];
  const missingVariables = requiredVariables.filter((name) => !process.env[name]?.trim());
  if (missingVariables.length > 0) {
    throw new Error(`Missing required Vercel environment variables: ${missingVariables.join(', ')}`);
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
    app(req, res);
  } catch (error) {
    console.error('Failed to initialize Vercel API:', error);
    res.status(500).json({ error: 'A API não conseguiu iniciar. Verifique a configuração do banco e as variáveis de ambiente.' });
  }
}
