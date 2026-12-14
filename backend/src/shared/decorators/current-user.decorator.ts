import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

export interface AuthUserPayload {
  sub: number;
  email: string;
  role: 'USER' | 'ADMIN';
  verified: boolean;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUserPayload | undefined => {
    const request = ctx.switchToHttp().getRequest<Request & { user?: AuthUserPayload }>();
    return request.user;
  },
);
