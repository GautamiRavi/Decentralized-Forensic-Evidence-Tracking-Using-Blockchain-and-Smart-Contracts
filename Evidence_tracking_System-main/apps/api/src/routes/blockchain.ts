import { FastifyInstance } from 'fastify';
import { blockchainService } from '../services/blockchainService';

export async function blockchainRoutes(app: FastifyInstance) {
  app.get('/api/blockchain/status', async () => {
    return await blockchainService.getStatus();
  });

  app.get('/api/blockchain/verify/:query', async (request, reply) => {
    const { query } = request.params as { query: string };
    if (!query) {
      return reply.status(400).send({ error: 'Evidence query parameter required' });
    }
    return await blockchainService.verifyEvidenceOnChain(query);
  });

  app.post('/api/blockchain/verify', async (request, reply) => {
    const body = (request.body as any) || {};
    const q = body.query || body.id || body.evidenceNumber || body.sha256;
    if (!q) {
      return reply.status(400).send({ error: 'Evidence query required' });
    }
    return await blockchainService.verifyEvidenceOnChain(q);
  });
}
