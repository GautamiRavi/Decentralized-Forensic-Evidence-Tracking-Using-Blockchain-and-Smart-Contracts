import { FastifyInstance } from 'fastify';
import { caseService } from '../services/caseService';
import { authenticate, authorizeRoles } from '../middleware/auth';

export async function caseRoutes(app: FastifyInstance) {
  app.get('/api/cases', async () => {
    return await caseService.listCases();
  });

  app.get('/api/cases/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const caseData = await caseService.getCaseById(id);
    if (!caseData) {
      return reply.status(404).send({ error: 'Case not found' });
    }
    return caseData;
  });

  app.post(
    '/api/cases',
    { preHandler: [authenticate, authorizeRoles('INVESTIGATOR', 'SUPERVISING_OFFICER')] },
    async (request, reply) => {
      const body = request.body as any;
      if (!body.title) {
        return reply.status(400).send({ error: 'Case title is required' });
      }

      try {
        const newCase = await caseService.createCase(body, request.userPayload?.id);
        return reply.status(201).send(newCase);
      } catch (err: any) {
        return reply.status(500).send({ error: err.message });
      }
    }
  );

  app.patch(
    '/api/cases/:id/legal-hold',
    { preHandler: [authenticate, authorizeRoles('LEGAL_OFFICER', 'FORENSIC_HEAD', 'SUPERVISING_OFFICER')] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      try {
        const updated = await caseService.toggleLegalHold(id, request.userPayload?.id);
        return updated;
      } catch (err: any) {
        return reply.status(500).send({ error: err.message });
      }
    }
  );
}
