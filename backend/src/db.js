import mysql from 'mysql2/promise';
import { config } from './config.js';

// Shared connection pool used by every controller.
export const pool = mysql.createPool({
  host: config.db.host,
  port: config.db.port,
  user: config.db.user,
  password: config.db.password,
  database: config.db.database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

// Waits until MySQL accepts connections — important on the first
// docker-compose up, when the API starts faster than the DB.
export async function waitForDb({ retries = 30, delayMs = 2000 } = {}) {
  for (let i = 0; i < retries; i += 1) {
    try {
      await pool.query('SELECT 1');
      return;
    } catch (err) {
      console.log(`[db] not ready yet (${i + 1}/${retries}): ${err.code || err.message}`);
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  throw new Error('Database unreachable after retries');
}
