import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import { migrate as migratePglite } from 'drizzle-orm/pglite/migrator';
import { drizzle as drizzlePostgres } from 'drizzle-orm/node-postgres';
import { migrate as migratePostgres } from 'drizzle-orm/node-postgres/migrator';
import pg from 'pg';
import * as schema from './schema.js';

export const DATABASE = Symbol('DATABASE');
const MIGRATIONS_FOLDER = resolve(import.meta.dirname, '../../drizzle');

/** Misma API para PGlite y Postgres; los repositorios solo ven este tipo. */
export type Database = ReturnType<typeof drizzlePglite<typeof schema>>;

type DatabaseOptions = { url?: string; pgliteDir?: string };

/**
 * Con DATABASE_URL usa Postgres (producción). Sin ella, PGlite: Postgres embebido en un directorio local,
 * o en memoria si pgliteDir es 'memory://' (pruebas). En ambos casos aplica las migraciones pendientes.
 */
export const createDatabase = async ({ url, pgliteDir }: DatabaseOptions): Promise<{ db: Database; close: () => Promise<void> }> => {
  if (url) {
    const pool = new pg.Pool({ connectionString: url });
    const db = drizzlePostgres(pool, { schema });
    await migratePostgres(db, { migrationsFolder: MIGRATIONS_FOLDER });
    return { db: db as unknown as Database, close: () => pool.end() };
  }
  const dataDir = pgliteDir ?? resolve(process.cwd(), '.data/pglite');
  if (!dataDir.startsWith('memory://')) mkdirSync(dataDir, { recursive: true });
  const client = new PGlite(dataDir);
  const db = drizzlePglite(client, { schema });
  await migratePglite(db, { migrationsFolder: MIGRATIONS_FOLDER });
  return { db, close: () => client.close() };
};
