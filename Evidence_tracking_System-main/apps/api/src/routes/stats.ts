import { FastifyInstance } from 'fastify';
import { statsService } from '../services/statsService';

export async function statsRoutes(app: FastifyInstance) {
  app.get('/api/stats', async () => {
    return await statsService.getDashboardStats();
  });
}
