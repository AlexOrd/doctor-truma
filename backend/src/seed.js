import bcrypt from 'bcryptjs';
import { query } from './db.js';
import { config } from './config.js';

// Inserts the static admin user if it is not already present.
// Credentials come from .env (ADMIN_EMAIL / ADMIN_PASSWORD).
export async function seedAdmin() {
  const existing = await query('SELECT id FROM users WHERE email = ?', [config.admin.email]);
  if (existing.length > 0) {
    console.log('[seed] admin already present');
    return;
  }
  const passwordHash = await bcrypt.hash(config.admin.password, 10);
  await query(
    `INSERT INTO users (email, password_hash, full_name, role)
     VALUES (?, ?, 'Адміністратор системи', 'admin')`,
    [config.admin.email, passwordHash]
  );
  console.log(`[seed] admin created: ${config.admin.email}`);
}
