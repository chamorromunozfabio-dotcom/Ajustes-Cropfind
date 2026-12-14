import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../shared/prisma/prisma.service.js';

@Injectable()
export class FollowsService {
  constructor(private readonly prisma: PrismaService) {}

  async listMine(followerId: number) {
    const rows = await this.prisma.follow.findMany({
      where: { followerId },
      orderBy: { createdAt: 'desc' },
      select: { targetSlug: true, createdAt: true },
    });
    return rows.map((row) => row.targetSlug);
  }

  async follow(followerId: number, targetSlug: string) {
    const cleanSlug = targetSlug.trim().toLowerCase();
    if (!cleanSlug) {
      throw new BadRequestException('Slug de empresa inválido.');
    }

    const target = await this.prisma.user.findUnique({
      where: { slug: cleanSlug },
      select: { id: true, slug: true },
    });
    if (!target) {
      throw new NotFoundException('Empresa no encontrada.');
    }
    if (target.id === followerId) {
      throw new BadRequestException('No puedes seguir tu propia cuenta.');
    }

    await this.prisma.follow.upsert({
      where: {
        followerId_targetSlug: { followerId, targetSlug: cleanSlug },
      },
      update: {},
      create: { followerId, targetSlug: cleanSlug },
    });

    return { ok: true, slug: cleanSlug };
  }

  async unfollow(followerId: number, targetSlug: string) {
    const cleanSlug = targetSlug.trim().toLowerCase();
    await this.prisma.follow.deleteMany({
      where: { followerId, targetSlug: cleanSlug },
    });
    return { ok: true, slug: cleanSlug };
  }
}
