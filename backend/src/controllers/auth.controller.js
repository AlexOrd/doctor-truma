import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../db.js';
import { config } from '../config.js';

// Patient registration: store hashed password, return JWT.
export async function register(req, res) {
  const { email, password, fullName, phone } = req.body || {};

  if (!email || !password || !fullName) {
    return res.status(400).json({ error: 'email, password and fullName are required' });
  }

  const existing = await query('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length > 0) {
    return res.status(409).json({ error: 'User with this email already exists' });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const result = await query(
    `INSERT INTO users (email, password_hash, full_name, phone, role)
     VALUES (?, ?, ?, ?, 'patient')`,
    [email, passwordHash, fullName, phone || null]
  );

  const token = jwt.sign(
    { id: result.insertId, email, role: 'patient', fullName },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );

  res.status(201).json({
    token,
    user: { id: result.insertId, email, fullName, role: 'patient' },
  });
}

// Login: patients + admin share one endpoint; the role comes from the row.
export async function login(req, res) {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ error: 'email and password are required' });
  }

  const rows = await query(
    'SELECT id, email, password_hash, full_name, role FROM users WHERE email = ?',
    [email]
  );
  if (rows.length === 0) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const user = rows[0];
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role, fullName: user.full_name },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );

  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      role: user.role,
    },
  });
}

export async function me(req, res) {
  res.json({ user: req.user });
}
