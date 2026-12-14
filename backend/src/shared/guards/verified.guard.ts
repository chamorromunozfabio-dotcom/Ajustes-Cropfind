import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import type { Request } from 'express';
import type { AuthUserPayload } from '../decorators/current-user.decorator.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class VerifiedGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: AuthUserPayload }>();

    const user = request.user;
    if (!user) {
      throw new ForbiddenException('Tu empresa aún no está verificada.');
    }

    const dbUser = await this.prisma.user.findUnique({
      where: { id: user.sub },
      select: { verified: true },
    });

    if (!dbUser?.verified) {
      throw new ForbiddenException(
        'Tu cuenta debe estar verificada por CropFind para realizar esta acción.',
      );
    }

    return true;
  }
}
