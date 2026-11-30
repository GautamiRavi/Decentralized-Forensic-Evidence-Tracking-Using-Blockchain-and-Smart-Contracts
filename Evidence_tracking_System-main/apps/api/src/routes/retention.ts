import { FastifyInstance } from 'fastify';
import { retentionService } from '../services/retentionService';

export async function retentionRoutes(app: FastifyInstance) {
  app.get('/api/retention', async () => {
    return await retentionService.listRetentionPolicies();
  });
}
