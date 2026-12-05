import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const localSchemaPath = path.resolve(__dirname, 'schema.sql');
const fallbackSchemaPath = path.resolve(process.cwd(), 'server', 'src', 'db', 'schema.sql');
const schemaPath = fs.existsSync(localSchemaPath) ? localSchemaPath : fallbackSchemaPath;

const EMBEDDED_SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS profile (
  id INTEGER PRIMARY KEY,
  full_name TEXT NOT NULL,
  display_name TEXT NOT NULL,
  title TEXT NOT NULL,
  location TEXT NOT NULL,
  linkedin_url TEXT NOT NULL,
  github_url TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  headline TEXT NOT NULL DEFAULT '',
  bio_paragraphs TEXT NOT NULL DEFAULT '[]',
  career_objective TEXT NOT NULL DEFAULT '',
  resume_url TEXT NOT NULL DEFAULT '',
  resume_file_name TEXT NOT NULL DEFAULT '',
  avatar_url TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS education (
  id TEXT PRIMARY KEY,
  institution TEXT NOT NULL,
  course TEXT NOT NULL,
  level TEXT NOT NULL,
  start_period TEXT NOT NULL DEFAULT '',
  end_period TEXT NOT NULL DEFAULT '',
  expected_end TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Em andamento',
  description TEXT NOT NULL DEFAULT '',
  highlights TEXT NOT NULL DEFAULT '[]',
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS experiences (
  id TEXT PRIMARY KEY,
  organization TEXT NOT NULL,
  role TEXT NOT NULL,
  employment_type TEXT NOT NULL,
  start_period TEXT NOT NULL DEFAULT '',
  end_period TEXT NOT NULL DEFAULT '',
  is_current INTEGER NOT NULL DEFAULT 0,
  summary TEXT NOT NULL DEFAULT '',
  activities TEXT NOT NULL DEFAULT '[]',
  skills TEXT NOT NULL DEFAULT '[]',
  tech_impact TEXT NOT NULL DEFAULT '',
  related_techs TEXT NOT NULL DEFAULT '[]',
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Em desenvolvimento',
  short_description TEXT NOT NULL DEFAULT '',
  full_description TEXT NOT NULL DEFAULT '',
  objective TEXT NOT NULL DEFAULT '',
  target_audience TEXT NOT NULL DEFAULT '',
  features TEXT NOT NULL DEFAULT '[]',
  technologies TEXT NOT NULL DEFAULT '[]',
  development_steps TEXT NOT NULL DEFAULT '[]',
  next_improvements TEXT NOT NULL DEFAULT '[]',
  technical_highlights TEXT NOT NULL DEFAULT '[]',
  test_results TEXT NOT NULL DEFAULT '',
  live_url TEXT NOT NULL DEFAULT '',
  github_url TEXT NOT NULL DEFAULT '',
  images TEXT NOT NULL DEFAULT '[]',
  featured INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS technologies (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  familiarity TEXT NOT NULL DEFAULT 'Em desenvolvimento',
  icon_key TEXT NOT NULL DEFAULT 'code',
  notes TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS courses (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  institution TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Formação',
  description TEXT NOT NULL DEFAULT '',
  contents TEXT NOT NULL DEFAULT '[]',
  content_groups TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'Em andamento',
  start_date TEXT NOT NULL DEFAULT '',
  end_date TEXT NOT NULL DEFAULT '',
  external_url TEXT NOT NULL DEFAULT '',
  certificate_url TEXT NOT NULL DEFAULT '',
  has_certificate INTEGER NOT NULL DEFAULT 0,
  notes TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS roadmap_phases (
  id TEXT PRIMARY KEY,
  year_label TEXT NOT NULL,
  title TEXT NOT NULL,
  phase_subtitle TEXT NOT NULL DEFAULT '',
  is_future_plan INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'Planejado',
  description TEXT NOT NULL DEFAULT '',
  objectives TEXT NOT NULL DEFAULT '[]',
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS pillars (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  icon_key TEXT NOT NULL DEFAULT 'layers',
  objectives TEXT NOT NULL DEFAULT '[]',
  activities TEXT NOT NULL DEFAULT '[]',
  progress_note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Ativo',
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS workspace_tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'A fazer',
  priority TEXT NOT NULL DEFAULT 'Média',
  category TEXT NOT NULL DEFAULT 'Desenvolvimento',
  due_date TEXT NOT NULL DEFAULT '',
  project_id TEXT NOT NULL DEFAULT '',
  roadmap_phase_id TEXT NOT NULL DEFAULT '',
  roadmap_objective_id TEXT NOT NULL DEFAULT '',
  pillar_id TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  completed_at TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS achievements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Técnica',
  achieved_date TEXT NOT NULL DEFAULT '',
  is_completed INTEGER NOT NULL DEFAULT 1,
  related_url TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS activity_logs (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL DEFAULT '',
  action TEXT NOT NULL,
  summary TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS media_assets (
  id TEXT PRIMARY KEY,
  filename TEXT NOT NULL,
  original_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL DEFAULT 0,
  url TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'image',
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS admin_users (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);
`;

export interface DbAdapter {
  dialect: 'postgres' | 'sqlite';
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
  get<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T | null>;
  execute(sql: string, params?: unknown[]): Promise<void>;
  close(): Promise<void>;
}

function convertPlaceholdersToPg(sql: string): string {
  let index = 0;
  return sql.replace(/\?/g, () => `$${++index}`);
}

function shouldUseSsl(databaseUrl: string): boolean {
  if (process.env.PG_SSL === 'true') return true;
  if (process.env.PG_SSL === 'false') return false;
  if (process.env.VERCEL) return true;
  return /sslmode=require|neon\.tech|supabase|render\.com|railway/i.test(databaseUrl);
}

export async function createDatabase(customSqlitePath?: string): Promise<DbAdapter> {
  const schemaSql = fs.existsSync(schemaPath) ? fs.readFileSync(schemaPath, 'utf-8') : EMBEDDED_SCHEMA_SQL;
  const databaseUrl = process.env.DATABASE_URL?.trim();

  if (databaseUrl && !customSqlitePath) {
    const pool = new pg.Pool({
      connectionString: databaseUrl,
      ssl: shouldUseSsl(databaseUrl) ? { rejectUnauthorized: false } : undefined,
      max: process.env.VERCEL ? 3 : 10,
    });
    await pool.query(schemaSql);
    return {
      dialect: 'postgres',
      async query<T>(sql: string, params: unknown[] = []): Promise<T[]> {
        const result = await pool.query(convertPlaceholdersToPg(sql), params);
        return result.rows as T[];
      },
      async get<T>(sql: string, params: unknown[] = []): Promise<T | null> {
        const result = await pool.query(convertPlaceholdersToPg(sql), params);
        return (result.rows[0] as T) ?? null;
      },
      async execute(sql: string, params: unknown[] = []): Promise<void> {
        await pool.query(convertPlaceholdersToPg(sql), params);
      },
      async close(): Promise<void> {
        await pool.end();
      },
    };
  }

  const isVercel = Boolean(process.env.VERCEL);
  const dataDir = isVercel ? '/tmp' : path.resolve(process.cwd(), 'server', 'data');
  if (!customSqlitePath && !fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const dbFile = customSqlitePath || path.join(dataDir, 'portfolio.db');
  const { DatabaseSync } = await import('node:sqlite');
  const sqlite = new DatabaseSync(dbFile);
  sqlite.exec('PRAGMA journal_mode = WAL;');
  sqlite.exec(schemaSql);

  return {
    dialect: 'sqlite',
    async query<T>(sql: string, params: unknown[] = []): Promise<T[]> {
      const stmt = sqlite.prepare(sql);
      return stmt.all(...(params as (string | number | null | Uint8Array)[])) as T[];
    },
    async get<T>(sql: string, params: unknown[] = []): Promise<T | null> {
      const stmt = sqlite.prepare(sql);
      const row = stmt.get(...(params as (string | number | null | Uint8Array)[]));
      return (row as T) ?? null;
    },
    async execute(sql: string, params: unknown[] = []): Promise<void> {
      const stmt = sqlite.prepare(sql);
      stmt.run(...(params as (string | number | null | Uint8Array)[]));
    },
    async close(): Promise<void> {
      sqlite.close();
    },
  };
}
