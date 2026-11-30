import path from 'node:path';
import dotenv from 'dotenv';

// Load .env from monorepo root or local directory
dotenv.config({ path: path.resolve(process.cwd(), '../../.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import Fastify from 'fastify';
import cors from '@fastify/cors';
import fastifyJwt from '@fastify/jwt';
import multipart from '@fastify/multipart';
import { pool } from './db/pool';
import { storageService } from './services/storageService';
import { blockchainService } from './services/blockchainService';

import { authRoutes } from './routes/auth';
import { caseRoutes } from './routes/cases';
import { evidenceRoutes } from './routes/evidence';
import { custodyRoutes } from './routes/custody';
import { verificationRoutes } from './routes/verification';
import { courtReportRoutes } from './routes/courtReports';
import { auditRoutes } from './routes/audit';
import { retentionRoutes } from './routes/retention';
import { statsRoutes } from './routes/stats';
import { blockchainRoutes } from './routes/blockchain';

const app = Fastify({ logger: true });
const port = Number(process.env.API_PORT ?? 3001);

// 1. CORS
await app.register(cors, {
  origin: process.env.WEB_ORIGIN ?? 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
});

// 2. JWT Authentication
await app.register(fastifyJwt, {
  secret: process.env.JWT_SECRET || 'ev-super-secure-jwt-secret-key-replace-in-production',
});

// 3. Multipart File Uploads
await app.register(multipart, {
  limits: {
    fileSize: 1024 * 1024 * 500, // 500 MB max for forensic images/memory dumps
  },
});

// 4. Feature Routes
await app.register(authRoutes);
await app.register(caseRoutes);
await app.register(evidenceRoutes);
await app.register(custodyRoutes);
await app.register(verificationRoutes);
await app.register(courtReportRoutes);
await app.register(auditRoutes);
await app.register(retentionRoutes);
await app.register(statsRoutes);
await app.register(blockchainRoutes);

// 5. Extended Health & System Diagnostics
app.get('/health', async () => {
  let dbStatus = 'disconnected';
  let dbTime: string | null = null;
  try {
    const result = await pool.query('SELECT NOW()');
    dbStatus = 'connected';
    dbTime = result.rows[0].now;
  } catch (err: any) {
    dbStatus = `error: ${err.message}`;
  }

  const storageStatus = await storageService.getStatus();
  const blockchainStatus = await blockchainService.getStatus();

  const isHealthy = dbStatus === 'connected' && storageStatus.connected;

  return {
    status: isHealthy ? 'ok' : 'degraded',
    service: 'forensic-evidence-api',
    stage: 2,
    database: {
      status: dbStatus,
      time: dbTime,
    },
    storage: storageStatus,
    blockchain: blockchainStatus,
  };
});

// 6. Startup Initializations
try {
  await storageService.ensureBucket();
} catch (err: any) {
  app.log.warn({ error: err.message }, 'Storage bucket initialization check failed');
}

let dbConnected = false;
try {
  const result = await pool.query('SELECT NOW()');
  app.log.info({ databaseTime: result.rows[0].now }, 'PostgreSQL connected successfully');
  dbConnected = true;
} catch (error: any) {
  app.log.error(
    { error: error.message },
    'PostgreSQL connection check failed. Ensure PostgreSQL is running on port 5432 or DATABASE_URL is configured.'
  );
}

await app.listen({ host: '0.0.0.0', port });
app.log.info(`Forensic Evidence API server listening on http://localhost:${port}`);
