import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../../shared/prisma/prisma.service.js';
import type { CreateProductDto } from './dto/create-product.dto.js';
import type { QueryProductsDto } from './dto/query-products.dto.js';
import type { UpdateProductDto } from './dto/update-product.dto.js';

const OWNER_PUBLIC_SELECT = {
  id: true,
  empresa: true,
  slug: true,
  verified: true,
  location: true,
} as const;

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: QueryProductsDto) {
    const where: Prisma.ProductWhereInput = {};
    if (query.category) {
      where.category = { equals: query.category, mode: 'insensitive' };
    }
    if (query.ownerId) {
      where.ownerId = query.ownerId;
    }
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
        { category: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const skip = (query.page - 1) * query.limit;

    const [items, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: { createdAt: 'desc' },
        include: { owner: { select: OWNER_PUBLIC_SELECT } },
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      items,
      total,
      page: query.page,
      limit: query.limit,
    };
  }

  async findMine(ownerId: number) {
    return this.prisma.product.findMany({
      where: { ownerId },
      orderBy: { createdAt: 'desc' },
      include: { inventoryItem: true },
    });
  }

  async findOne(id: number) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { owner: { select: OWNER_PUBLIC_SELECT } },
    });
    if (!product) {
      throw new NotFoundException('Producto no encontrado.');
    }
    return product;
  }

  async create(ownerId: number, dto: CreateProductDto) {
    return this.prisma.$transaction(async (tx) => {
      const product = await tx.product.create({
        data: {
          ownerId,
          name: dto.name,
          category: dto.category,
          price: dto.price,
          unit: dto.unit,
          availableQty: dto.availableQty,
          availability: dto.availability ?? 'Disponible',
          description: dto.description ?? '',
          cover: dto.cover ?? null,
          photos: (dto.photos ?? []) as Prisma.InputJsonValue,
          tags: (dto.tags ?? []) as Prisma.InputJsonValue,
          certifications: (dto.certifications ?? []) as Prisma.InputJsonValue,
          featured: dto.featured ?? false,
        },
        include: { owner: { select: OWNER_PUBLIC_SELECT } },
      });

      await tx.inventoryItem.create({
        data: {
          ownerId,
          productId: product.id,
          stock: dto.availableQty,
        },
      });

      return product;
    });
  }

  async update(ownerId: number, id: number, dto: UpdateProductDto) {
    const existing = await this.prisma.product.findUnique({
      where: { id },
      select: { id: true, ownerId: true },
    });
    if (!existing) {
      throw new NotFoundException('Producto no encontrado.');
    }
    if (existing.ownerId !== ownerId) {
      throw new ForbiddenException('No puedes modificar un producto ajeno.');
    }

    const data: Prisma.ProductUpdateInput = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.category !== undefined) data.category = dto.category;
    if (dto.price !== undefined) data.price = dto.price;
    if (dto.unit !== undefined) data.unit = dto.unit;
    if (dto.availableQty !== undefined) data.availableQty = dto.availableQty;
    if (dto.availability !== undefined) data.availability = dto.availability;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.cover !== undefined) data.cover = dto.cover || null;
    if (dto.photos !== undefined)
      data.photos = dto.photos as Prisma.InputJsonValue;
    if (dto.tags !== undefined) data.tags = dto.tags as Prisma.InputJsonValue;
    if (dto.certifications !== undefined)
      data.certifications = dto.certifications as Prisma.InputJsonValue;
    if (dto.featured !== undefined) data.featured = dto.featured;

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.product.update({
        where: { id },
        data,
        include: { owner: { select: OWNER_PUBLIC_SELECT } },
      });

      if (dto.availableQty !== undefined) {
        await tx.inventoryItem.updateMany({
          where: { productId: id, ownerId },
          data: { stock: dto.availableQty },
        });
      }

      return updated;
    });
  }

  async remove(ownerId: number, id: number) {
    const existing = await this.prisma.product.findUnique({
      where: { id },
      select: { id: true, ownerId: true },
    });
    if (!existing) {
      throw new NotFoundException('Producto no encontrado.');
    }
    if (existing.ownerId !== ownerId) {
      throw new ForbiddenException('No puedes eliminar un producto ajeno.');
    }

    await this.prisma.product.delete({ where: { id } });
    return { ok: true };
  }
}
