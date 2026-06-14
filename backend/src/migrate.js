import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Executes the schema SQL on every startup. CREATE TABLE statements
// use IF NOT EXISTS, so this is safe to run repeatedly.
export async function runMigrations() {
  const sqlPath = path.join(__dirname, '..', 'db', 'init.sql');
  const raw = await fs.readFile(sqlPath, 'utf-8');

  // Strip "--" line comments, then split into individual statements.
  const cleaned = raw
    .split('\n')
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n');

  const statements = cleaned
    .split(';')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  for (const sql of statements) {
    await pool.query(sql);
  }
  console.log(`[migrate] applied ${statements.length} statements`);
}
