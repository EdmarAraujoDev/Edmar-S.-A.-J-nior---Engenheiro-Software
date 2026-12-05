import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const localSchemaPath = path.resolve(__dirname, 'schema.sql');
const fallbackSchemaPath = path.resolve(process.cwd(), 'server', 'src', 'db', 'schema.sql');
const schemaPath = fs.existsSync(localSchemaPath) ? localSchemaPath : fallbackSchemaPath;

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

export async function createDatabase(customSqlitePath?: string): Promise<DbAdapter> {
  const schemaSql = fs.readFileSync(schemaPath, 'utf-8');
  const databaseUrl = process.env.DATABASE_URL?.trim();

  if (databaseUrl && !customSqlitePath) {
    const pool = new pg.Pool({
      connectionString: databaseUrl,
      ssl: process.env.PG_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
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

  const dataDir = path.resolve(process.cwd(), 'server', 'data');
  if (!customSqlitePath && !fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const dbFile = customSqlitePath || path.join(dataDir, 'portfolio.db');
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
