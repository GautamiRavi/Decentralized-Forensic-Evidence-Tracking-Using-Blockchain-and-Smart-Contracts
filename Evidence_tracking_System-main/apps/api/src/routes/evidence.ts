import { FastifyInstance } from 'fastify';
import { evidenceService } from '../services/evidenceService';
import { authenticate, authorizeRoles } from '../middleware/auth';

export async function evidenceRoutes(app: FastifyInstance) {
  app.get('/api/evidence', async (request) => {
    const { caseId } = request.query as { caseId?: string };
    return await evidenceService.listEvidence(caseId);
  });

  app.get('/api/evidence/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const ev = await evidenceService.getEvidenceById(id);
    if (!ev) {
      return reply.status(404).send({ error: 'Evidence item not found' });
    }
    return ev;
  });

  app.post(
    '/api/evidence',
    { preHandler: [authenticate, authorizeRoles('INVESTIGATOR', 'FORENSIC_ANALYST')] },
    async (request, reply) => {
      try {
        let payload: any = {};
        let fileBuffer: Buffer | undefined;

        if (request.isMultipart()) {
          const parts = request.parts();
          for await (const part of parts) {
            if (part.type === 'file') {
              fileBuffer = await part.toBuffer();
              payload.fileName = part.filename;
              payload.mimeType = part.mimetype;
            } else {
              payload[part.fieldname] = part.value;
            }
          }
        } else {
          payload = request.body || {};
        }

        if (!payload.caseId && !payload.caseNumber) {
          return reply.status(400).send({ error: 'caseId or caseNumber is required' });
        }

        const newEv = await evidenceService.registerEvidence(
          {
            caseId: payload.caseId || payload.caseNumber,
            type: payload.type || 'Encrypted Forensic Image (.E01)',
            description: payload.description || 'Forensic digital evidence capture',
            sha256: payload.sha256,
            fileBuffer,
            sizeBytes: payload.sizeBytes ? Number(payload.sizeBytes) : undefined,
            mimeType: payload.mimeType,
          },
          request.userPayload?.id
        );

        return reply.status(201).send(newEv);
      } catch (err: any) {
        return reply.status(500).send({ error: err.message });
      }
    }
  );

  app.post(
    '/api/evidence/:id/seal',
    { preHandler: [authenticate, authorizeRoles('FORENSIC_HEAD', 'LEGAL_OFFICER')] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      try {
        const sealed = await evidenceService.sealEvidence(id, request.userPayload?.id);
        return sealed;
      } catch (err: any) {
        return reply.status(500).send({ error: err.message });
      }
    }
  );

  app.get(
    '/api/evidence/:id/download',
    { preHandler: [authenticate, authorizeRoles('INVESTIGATOR', 'FORENSIC_ANALYST', 'FORENSIC_HEAD', 'SUPERVISING_OFFICER', 'LEGAL_OFFICER', 'COURT_OFFICIAL')] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      try {
        const fileData = await evidenceService.downloadEvidenceFile(id, request.userPayload?.id);
        reply.header('Content-Type', fileData.mimeType || 'application/octet-stream');
        reply.header('Content-Disposition', `attachment; filename="${fileData.fileName}"`);
        reply.header('X-Evidence-SHA256', fileData.sha256);
        reply.header('X-Evidence-Integrity-Verified', fileData.integrityVerified ? 'true' : 'false');
        return reply.send(fileData.data);
      } catch (err: any) {
        return reply.status(404).send({ error: err.message });
      }
    }
  );
}
