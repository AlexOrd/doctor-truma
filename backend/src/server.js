import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { pool, waitForDb } from './db.js';
import { runMigrations } from './migrate.js';
import { seedAdmin } from './seed.js';
import authRouter from './routes/auth.routes.js';
import doctorsRouter from './routes/doctors.routes.js';
import appointmentsRouter from './routes/appointments.routes.js';
import adminRouter from './routes/admin.routes.js';

const app = express();

app.use(cors());
app.use(express.json());

// Healthcheck — used by Docker and nginx upstream probe.
app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', db: 'reachable' });
  } catch (err) {
    res.status(500).json({ status: 'degraded', error: String(err.message) });
  }
});

app.use('/api/auth', authRouter);
app.use('/api/doctors', doctorsRouter);
app.use('/api/appointments', appointmentsRouter);
app.use('/api/admin', adminRouter);

// Generic error handler.
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

async function bootstrap() {
  await waitForDb();
  await runMigrations();
  await seedAdmin();
  app.listen(config.port, () => {
    console.log(`API listening on port ${config.port}`);
  });
}

bootstrap().catch((err) => {
  console.error('Fatal bootstrap error:', err);
  process.exit(1);
});
