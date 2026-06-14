import 'dotenv/config';

export const config = {
  port: Number(process.env.BACKEND_PORT) || 3001,
  jwt: {
    secret: process.env.JWT_SECRET || 'dev-secret-change-me',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  },
  db: {
    host: process.env.MYSQL_HOST || 'mysql',
    port: Number(process.env.MYSQL_PORT) || 3306,
    user: process.env.MYSQL_USER || 'truma',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'doctor_truma',
  },
  admin: {
    email: process.env.ADMIN_EMAIL || 'admin@doctor-truma.local',
    password: process.env.ADMIN_PASSWORD || 'admin123',
  },
};
