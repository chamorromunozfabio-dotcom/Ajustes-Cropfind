import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../shared/prisma/prisma.service.js';
import type { CreateMovementDto } from './dto/create-movement.dto.js';
import type { UpdateInventoryDto } from './dto/update-inventory.dto.js';

@Injectable()
export class InventoryService {
  constructor(private readonly prisma: PrismaService) {}

  async listMine(ownerId: number) {
    return this.prisma.inventoryItem.findMany({
      where: { ownerId },
      orderBy: { updatedAt: 'desc' },
      include: {
        product: true,
        movements: {
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
      },
    });
  }

  async updateSettings(
    ownerId: number,
    productId: number,
    dto: UpdateInventoryDto,
  ) {
    const item = await this.findOwnedItem(ownerId, productId);

    return this.prisma.inventoryItem.update({
      where: { id: item.id },
      data: {
        ...(dto.threshold !== undefined ? { threshold: dto.threshold } : {}),
        ...(dto.autoOutOfStock !== undefined
          ? { autoOutOfStock: dto.autoOutOfStock }
          : {}),
      },
      include: { product: true },
    });
  }

  async registerMovement(
    ownerId: number,
    productId: number,
    dto: CreateMovementDto,
  ) {
    const item = await this.findOwnedItem(ownerId, productId);

    let nextStock = item.stock;
    if (dto.type === 'IN') {
      nextStock = item.stock + dto.quantity;
    } else if (dto.type === 'OUT') {
      if (dto.quantity > item.stock) {
        throw new BadRequestException(
          'Stock insuficiente para realizar la salida.',
        );
      }
      nextStock = item.stock - dto.quantity;
    } else {
      nextStock = dto.quantity;
    }

    return this.prisma.$transaction(async (tx) => {
      const updatedItem = await tx.inventoryItem.update({
        where: { id: item.id },
        data: { stock: nextStock },
        include: { product: true },
      });

      const movement = await tx.stockMovement.create({
        data: {
          ownerId,
          inventoryItemId: item.id,
          type: dto.type,
          quantity: dto.quantity,
          note: dto.note ?? null,
        },
      });

      let nextAvailability = updatedItem.product.availability;
      if (item.autoOutOfStock && nextStock === 0) {
        nextAvailability = 'Agotado';
      } else if (nextStock > 0 && nextAvailability === 'Agotado') {
        nextAvailability = 'Disponible';
      }

      await tx.product.update({
        where: { id: productId },
        data: {
          availableQty: nextStock,
          availability: nextAvailability,
        },
      });

      return { item: updatedItem, movement };
    });
  }

  private async findOwnedItem(ownerId: number, productId: number) {
    const item = await this.prisma.inventoryItem.findUnique({
      where: { productId },
    });
    if (!item) {
      throw new NotFoundException('Registro de inventario no encontrado.');
    }
    if (item.ownerId !== ownerId) {
      throw new ForbiddenException(
        'No tienes permisos sobre el inventario de otro usuario.',
      );
    }
    return item;
  }
}
