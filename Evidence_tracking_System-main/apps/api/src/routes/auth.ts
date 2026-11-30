import { FastifyInstance } from 'fastify';
import { authService } from '../services/authService';
import { authenticate } from '../middleware/auth';

export async function authRoutes(app: FastifyInstance) {
  app.post('/api/auth/login', async (request, reply) => {
    const { email, password, selectedRole } = request.body as any;
    if (!email || !password) {
      return reply.status(400).send({ error: 'Email and password are required' });
    }

    try {
      const user = await authService.authenticate(email, password, selectedRole);
      const token = app.jwt.sign({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        walletAddress: user.walletAddress,
      });

      return {
        user,
        token,
      };
    } catch (err: any) {
      return reply.status(401).send({ error: err.message });
    }
  });

  app.post('/api/auth/demo-login', async (request, reply) => {
    const { targetRole } = request.body as any;
    if (!targetRole) {
      return reply.status(400).send({ error: 'targetRole is required' });
    }

    try {
      const user = await authService.demoLogin(targetRole);
      const token = app.jwt.sign({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        walletAddress: user.walletAddress,
      });

      return {
        user,
        token,
      };
    } catch (err: any) {
      return reply.status(404).send({ error: err.message });
    }
  });

  app.get('/api/auth/me', { preHandler: [authenticate] }, async (request) => {
    return { user: request.userPayload };
  });
}
