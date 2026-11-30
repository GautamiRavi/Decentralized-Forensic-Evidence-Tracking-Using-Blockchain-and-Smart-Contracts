import { FastifyInstance } from 'fastify';
import { verificationService } from '../services/verificationService';
import { authenticate, authorizeRoles } from '../middleware/auth';

export async function verificationRoutes(app: FastifyInstance) {
  // Authenticated verification
  app.post(
    '/api/verification/:id',
    { preHandler: [authenticate, authorizeRoles('FORENSIC_ANALYST', 'COURT_OFFICIAL', 'LEGAL_OFFICER', 'INVESTIGATOR', 'SUPERVISING_OFFICER', 'FORENSIC_HEAD')] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      try {
        const result = await verificationService.verifyEvidence(id, request.userPayload?.id);
        return result;
      } catch (err: any) {
        return reply.status(500).send({ error: err.message });
      }
    }
  );

  // Simulation tamper toggle
  app.post(
    '/api/verification/:id/tamper',
    { preHandler: [authenticate, authorizeRoles('FORENSIC_ANALYST', 'FORENSIC_HEAD')] },
    async (request, reply) => {
    const { id } = request.params as { id: string };
    try {
      const res = await verificationService.simulateTamper(id, request.userPayload?.id);
      return res;
    } catch (err: any) {
      return reply.status(500).send({ error: err.message });
    }
  });

  // Public verification endpoint (unauthenticated)
  app.get('/api/verification/public', async (request, reply) => {
    const { id, query: q } = request.query as { id?: string; query?: string };
    const queryParam = id || q;
    if (!queryParam) {
      return reply.status(400).send({ error: 'Evidence ID or SHA-256 hash parameter required' });
    }

    const matched = await verificationService.publicVerify(queryParam);
    if (!matched) {
      return reply.status(404).send({ error: 'No evidence artifact found matching query' });
    }
    return matched;
  });

  app.get('/api/verification/public/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const matched = await verificationService.publicVerify(id);
    if (!matched) {
      return reply.status(404).send({ error: 'No evidence artifact found matching identifier' });
    }
    return matched;
  });
}
