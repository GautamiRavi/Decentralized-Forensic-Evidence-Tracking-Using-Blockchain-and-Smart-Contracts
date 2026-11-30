import { FastifyInstance } from 'fastify';
import { custodyService } from '../services/custodyService';
import { authenticate, authorizeRoles } from '../middleware/auth';

export async function custodyRoutes(app: FastifyInstance) {
  app.get('/api/custody', async (request) => {
    const { evidenceId } = request.query as { evidenceId?: string };
    return await custodyService.listTransfers(evidenceId);
  });

  app.get('/api/custody/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const tr = await custodyService.getTransferById(id);
    if (!tr) {
      return reply.status(404).send({ error: 'Custody transfer record not found' });
    }
    return tr;
  });

  app.post(
    '/api/custody/transfers',
    { preHandler: [authenticate, authorizeRoles('INVESTIGATOR', 'FORENSIC_ANALYST', 'FORENSIC_HEAD', 'SUPERVISING_OFFICER')] },
    async (request, reply) => {
      const body = request.body as any;
      if (!body.evidenceId || !body.reason) {
        return reply.status(400).send({ error: 'evidenceId and reason are required' });
      }

      try {
        const newTr = await custodyService.requestTransfer(body, request.userPayload!.id);
        return reply.status(201).send(newTr);
      } catch (err: any) {
        return reply.status(500).send({ error: err.message });
      }
    }
  );

  // Level-1 Supervisory Approval
  app.post(
    '/api/custody/transfers/:id/approve-l1',
    { preHandler: [authenticate, authorizeRoles('SUPERVISING_OFFICER')] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const { approve = true } = (request.body as any) || {};

      try {
        const updated = await custodyService.approveTransferL1(id, request.userPayload!.id, approve);
        return updated;
      } catch (err: any) {
        return reply.status(400).send({ error: err.message });
      }
    }
  );

  // Level-2 Forensic Head Approval
  app.post(
    '/api/custody/transfers/:id/approve-l2',
    { preHandler: [authenticate, authorizeRoles('FORENSIC_HEAD')] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const { approve = true } = (request.body as any) || {};

      try {
        const updated = await custodyService.approveTransferL2(id, request.userPayload!.id, approve);
        return updated;
      } catch (err: any) {
        return reply.status(400).send({ error: err.message });
      }
    }
  );

  // Recipient Acceptance
  app.post(
    '/api/custody/transfers/:id/accept',
    { preHandler: [authenticate, authorizeRoles('INVESTIGATOR', 'FORENSIC_ANALYST', 'FORENSIC_HEAD', 'SUPERVISING_OFFICER')] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const { accept = true } = (request.body as any) || {};

      try {
        const updated = await custodyService.acceptTransfer(id, request.userPayload!.id, accept);
        return updated;
      } catch (err: any) {
        return reply.status(400).send({ error: err.message });
      }
    }
  );

  // Approvals convenience aliases
  app.get('/api/approvals', async () => {
    return await custodyService.listTransfers();
  });
}
