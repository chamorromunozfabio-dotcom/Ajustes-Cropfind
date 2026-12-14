import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../shared/prisma/prisma.service.js';
import {
  PUBLIC_COMPANY_SELECT,
  SAFE_USER_SELECT,
} from '../../shared/prisma/user-select.js';
import type { UpdateProfileDto } from './dto/update-profile.dto.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getMe(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: SAFE_USER_SELECT,
    });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado.');
    }
    return user;
  }

  async updateMe(userId: number, dto: UpdateProfileDto) {
    const data: Record<string, unknown> = {};
    if (dto.empresa !== undefined) data.empresa = dto.empresa;
    if (dto.sector !== undefined) data.sector = dto.sector;
    if (dto.location !== undefined) data.location = dto.location;
    if (dto.nit !== undefined) data.nit = dto.nit || null;
    if (dto.phone !== undefined) data.phone = dto.phone;
    if (dto.employees !== undefined) data.employees = dto.employees || null;
    if (dto.capacity !== undefined) data.capacity = dto.capacity || null;
    if (dto.description !== undefined)
      data.description = dto.description || null;

    const user = await this.prisma.user.update({
      where: { id: userId },
      data,
      select: SAFE_USER_SELECT,
    });
    return user;
  }

  async getPublicCompanyBySlug(slug: string) {
    const company = await this.prisma.user.findUnique({
      where: { slug },
      select: PUBLIC_COMPANY_SELECT,
    });
    if (!company) {
      throw new NotFoundException('Empresa no encontrada.');
    }
    return company;
  }
}
