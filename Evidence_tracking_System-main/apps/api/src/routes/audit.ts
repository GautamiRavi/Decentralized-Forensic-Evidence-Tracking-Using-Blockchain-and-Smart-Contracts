import { FastifyInstance } from 'fastify';
import { auditService } from '../services/auditService';

export async function auditRoutes(app: FastifyInstance) {
  app.get('/api/audit', async (request) => {
    const { severity, limit } = request.query as { severity?: string; limit?: string };
    return await auditService.list({
      severity,
      limit: limit ? parseInt(limit, 10) : undefined,
    });
  });
}
