import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../shared/prisma/prisma.service.js';
import type { CreateOrderDto } from './dto/create-order.dto.js';

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async listMine(buyerId: number) {
    return this.prisma.order.findMany({
      where: { buyerId },
      orderBy: { createdAt: 'desc' },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                unit: true,
                cover: true,
                owner: { select: { id: true, empresa: true, slug: true } },
              },
            },
          },
        },
      },
    });
  }

  async findOneMine(buyerId: number, id: number) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true, unit: true, cover: true },
            },
          },
        },
      },
    });
    if (!order) {
      throw new NotFoundException('Pedido no encontrado.');
    }
    if (order.buyerId !== buyerId) {
      throw new ForbiddenException('No puedes consultar un pedido ajeno.');
    }
    return order;
  }

  async create(buyerId: number, dto: CreateOrderDto) {
    const qtyByProduct = new Map<number, number>();
    for (const item of dto.items) {
      qtyByProduct.set(
        item.productId,
        (qtyByProduct.get(item.productId) ?? 0) + item.qty,
      );
    }

    const productIds = Array.from(qtyByProduct.keys());

    return this.prisma.$transaction(async (tx) => {
      const products = await tx.product.findMany({
        where: { id: { in: productIds } },
        include: { inventoryItem: true },
      });

      if (products.length !== productIds.length) {
        throw new NotFoundException(
          'Uno o más productos del pedido no existen.',
        );
      }

      let totalCop = 0;
      const orderItemsData: Array<{
        productId: number;
        qty: number;
        unitPrice: number;
      }> = [];
      const sellerIds = new Set<number>();

      for (const product of products) {
        const qty = qtyByProduct.get(product.id) ?? 0;
        if (product.ownerId === buyerId) {
          throw new BadRequestException(
            `No puedes comprar tu propio producto (${product.name}).`,
          );
        }

        const currentStock = product.inventoryItem?.stock ?? product.availableQty;
        if (qty > currentStock) {
          throw new BadRequestException(
            `Stock insuficiente para ${product.name} (disponible: ${currentStock}).`,
          );
        }

        totalCop += product.price * qty;
        orderItemsData.push({
          productId: product.id,
          qty,
          unitPrice: product.price,
        });
        sellerIds.add(product.ownerId);
      }

      const order = await tx.order.create({
        data: {
          buyerId,
          totalCop,
          notes: dto.notes ?? null,
          items: { create: orderItemsData },
        },
        include: { items: true },
      });

      for (const product of products) {
        const qty = qtyByProduct.get(product.id) ?? 0;
        const currentStock = product.inventoryItem?.stock ?? product.availableQty;
        const nextStock = currentStock - qty;

        if (product.inventoryItem) {
          await tx.inventoryItem.update({
            where: { id: product.inventoryItem.id },
            data: { stock: nextStock },
          });

          await tx.stockMovement.create({
            data: {
              ownerId: product.ownerId,
              inventoryItemId: product.inventoryItem.id,
              type: 'OUT',
              quantity: qty,
              note: `Pedido #${order.id}`,
            },
          });
        }

        const nextAvailability =
          (product.inventoryItem?.autoOutOfStock ?? true) && nextStock === 0
            ? 'Agotado'
            : product.availability;

        await tx.product.update({
          where: { id: product.id },
          data: {
            availableQty: nextStock,
            availability: nextAvailability,
          },
        });
      }

      for (const sellerId of sellerIds) {
        await tx.notification.create({
          data: {
            userId: sellerId,
            title: `Nuevo pedido #${order.id}`,
            message: `Recibiste un nuevo pedido por $${totalCop.toLocaleString('es-CO')} COP.`,
          },
        });
      }

      return order;
    });
  }
}
