import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

const DB_PATH = process.env.DB_PATH ?? join(process.cwd(), 'data', 'app.db');
mkdirSync(dirname(DB_PATH), { recursive: true });

interface Stmt {
  all(): unknown[];
  get(): unknown;
}

interface DB {
  prepare(sql: string): Stmt;
  exec(sql: string): void;
  pragma(s: string): void;
}

function openDb(): DB {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const BetterSqlite = require('better-sqlite3') as new (path: string) => DB;
    const inst = new BetterSqlite(DB_PATH);
    inst.pragma('foreign_keys = ON');
    inst.pragma('journal_mode = WAL');
    return inst;
  } catch {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { DatabaseSync } = require('node:sqlite') as {
      DatabaseSync: new (path: string) => DB;
    };
    const inst = new DatabaseSync(DB_PATH);
    inst.exec('PRAGMA foreign_keys = ON');
    return inst;
  }
}

export const db = openDb();

export function initSchema(): void {
  const schemaPath = join(__dirname, 'schema.sql');
  const sql = readFileSync(schemaPath, 'utf-8');
  db.exec(sql);
  console.log('[db] schema initialized at', DB_PATH);
}