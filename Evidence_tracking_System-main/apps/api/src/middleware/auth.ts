import { FastifyRequest, FastifyReply } from 'fastify';

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: string;
  walletAddress?: string;
}

declare module 'fastify' {
  interface FastifyRequest {
    userPayload?: AuthenticatedUser;
  }
}

export async function authenticate(request: FastifyRequest, reply: FastifyReply) {
  try {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Unauthorized: Missing or invalid authorization header' });
    }

    const token = authHeader.substring(7);
    const decoded = (await request.jwtVerify()) as AuthenticatedUser;
    request.userPayload = decoded;
  } catch (err: any) {
    return reply.status(401).send({ error: 'Unauthorized: Invalid or expired token' });
  }
}

export function authorizeRoles(...allowedRoles: string[]) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    if (!request.userPayload) {
      return reply.status(401).send({ error: 'Unauthorized: No active user session' });
    }

    if (!allowedRoles.includes(request.userPayload.role)) {
      return reply.status(403).send({
        error: `Forbidden: Role '${request.userPayload.role}' does not have required permissions (${allowedRoles.join(', ')})`,
      });
    }
  };
}
