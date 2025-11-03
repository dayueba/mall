import { Injectable } from '@nestjs/common';
import { PrismaService } from '@infrastructure/prisma/prisma.service';
import { Prisma } from '@prisma/client';

export interface ReserveInventoryItem {
  inventoryId?: string;
  productId?: string;
  skuCode: string;
  quantity: number;
}

export interface InventoryReservationResult {
  reservationId: string;
  inventoryId: string;
  quantity: number;
}

export const INVENTORY_SERVICE = Symbol('INVENTORY_SERVICE');

export interface InventoryService {
  reserve(orderId: string, items: ReserveInventoryItem[]): Promise<InventoryReservationResult[]>;
}

@Injectable()
export class InventoryReservationService implements InventoryService {
  constructor(private readonly prisma: PrismaService) {}

  async reserve(
    orderId: string,
    items: ReserveInventoryItem[]
  ): Promise<InventoryReservationResult[]> {
    if (items.length === 0) {
      throw new Error('库存锁定列表不能为空');
    }

    return this.prisma.$transaction(async (tx) => {
      for (const item of items) {
        const inventory = await this.resolveInventory(tx, item);

        if (!inventory) {
          throw new Error(`库存记录 ${item.inventoryId ?? item.skuCode} 不存在`);
        }

        if (inventory.availableQty < item.quantity) {
          throw new Error(`SKU ${item.skuCode} 库存不足`);
        }
      }

      const results: InventoryReservationResult[] = [];

      for (const item of items) {
        const inventory = await this.resolveInventory(tx, item);
        if (!inventory) {
          continue;
        }
        await tx.inventory.update({
          where: { inventoryId: inventory.inventoryId },
          data: {
            availableQty: { decrement: item.quantity },
            reservedQty: { increment: item.quantity }
          }
        });

        const reservation = await tx.inventoryReservation.create({
          data: {
            orderId,
            inventoryId: inventory.inventoryId,
            quantity: item.quantity
          }
        });

        results.push({
          reservationId: reservation.reservationId,
          inventoryId: inventory.inventoryId,
          quantity: item.quantity
        });
      }

      return results;
    });
  }

  private async resolveInventory(
    tx: Prisma.TransactionClient,
    item: ReserveInventoryItem
  ): Promise<
    | {
        inventoryId: string;
        availableQty: number;
        reservedQty: number;
      }
    | null
  > {
    if (item.inventoryId) {
      return tx.inventory.findUnique({ where: { inventoryId: item.inventoryId } });
    }

    return tx.inventory.findFirst({
      where: {
        skuCode: item.skuCode,
        ...(item.productId ? { productId: item.productId } : {})
      }
    });
  }
}

