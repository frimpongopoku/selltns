import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import type { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export interface SessionPayload {
  sub: string;
  email: string;
  tenantId: string;
  role: Role;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: SessionPayload }>();
    const authHeader = request.headers.authorization;
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.slice(7)
      : undefined;

    if (!token) {
      throw new UnauthorizedException('Missing session token');
    }

    let payload: SessionPayload & { kind?: string };
    try {
      payload = await this.jwtService.verifyAsync<
        SessionPayload & { kind?: string }
      >(token);
      // Superadmin tokens are a distinct, non-tenant session space (see
      // superadmin/superadmin-session.guard.ts) — reject them here even
      // though the signature is valid, so the two never become
      // interchangeable by accident.
    } catch {
      throw new UnauthorizedException('Invalid or expired session');
    }
    if (payload.kind === 'SUPERADMIN') {
      throw new UnauthorizedException('Invalid or expired session');
    }

    // The role in the token is a snapshot from sign-in. Use the current
    // one, so a promotion or demotion (or removal) takes effect on the next
    // request instead of when the session expires — the admin pages already
    // read the live role from /auth/me, and the two must agree.
    const membership = await this.prisma.tenantMembership.findUnique({
      where: {
        tenantId_userId: { tenantId: payload.tenantId, userId: payload.sub },
      },
      select: { role: true },
    });
    if (!membership) {
      throw new UnauthorizedException('Session no longer valid');
    }
    request.user = { ...payload, role: membership.role };
    return true;
  }
}
