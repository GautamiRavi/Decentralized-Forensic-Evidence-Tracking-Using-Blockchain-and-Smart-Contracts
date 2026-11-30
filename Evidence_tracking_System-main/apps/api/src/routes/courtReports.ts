import { FastifyInstance } from 'fastify';
import { courtReportService } from '../services/courtReportService';
import { pdfReportService } from '../services/pdfReportService';
import { authenticate, authorizeRoles } from '../middleware/auth';

export async function courtReportRoutes(app: FastifyInstance) {
  app.get('/api/court-reports', async (request) => {
    const { caseId } = request.query as { caseId?: string };
    const reports = await courtReportService.listReports();
    if (caseId) {
      const clean = caseId.trim().toLowerCase();
      return reports.filter(
        (r) =>
          r.caseNumber.toLowerCase() === clean ||
          r.id === clean ||
          r.caseNumber.toLowerCase().includes(clean)
      );
    }
    return reports;
  });

  // Dedicated Case Evidentiary Dossier Data
  app.get('/api/court-reports/case/:caseId/data', async (request, reply) => {
    const { caseId } = request.params as { caseId: string };
    try {
      const data = await pdfReportService.getCaseDossierData(caseId);
      return data;
    } catch (err: any) {
      return reply.status(404).send({ error: err.message });
    }
  });

  // Dedicated Formatted PDF Report
  app.get('/api/court-reports/case/:caseId/pdf', async (request, reply) => {
    const { caseId } = request.params as { caseId: string };
    try {
      const pdfBuffer = await pdfReportService.generatePdf(caseId);
      reply.header('Content-Type', 'application/pdf');
      reply.header('Content-Disposition', `inline; filename="court-dossier-${caseId}.pdf"`);
      return reply.send(pdfBuffer);
    } catch (err: any) {
      return reply.status(404).send({ error: err.message });
    }
  });

  app.post(
    '/api/court-reports',
    { preHandler: [authenticate, authorizeRoles('LEGAL_OFFICER', 'COURT_OFFICIAL', 'SUPERVISING_OFFICER', 'FORENSIC_HEAD')] },
    async (request, reply) => {
      const { caseId, evidenceId } = request.body as any;
      if (!caseId || !evidenceId) {
        return reply.status(400).send({ error: 'caseId and evidenceId are required' });
      }

      try {
        const report = await courtReportService.generateCourtPackage(caseId, evidenceId, request.userPayload?.id);
        return reply.status(201).send(report);
      } catch (err: any) {
        return reply.status(500).send({ error: err.message });
      }
    }
  );
}
