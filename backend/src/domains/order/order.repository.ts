import { Injectable } from '@nestjs/common';
import { PrismaService } from '@infrastructure/prisma/prisma.service';
import { OrderAggregate } from './order.aggregate';
import { OrderSnapshot } from './order.types';

export const ORDER_REPOSITORY = Symbol('ORDER_REPOSITORY');

export interface OrderRepository {
  save(order: OrderAggregate): Promise<OrderSnapshot>;
  findById(orderId: string): Promise<OrderAggregate | null>;
}

@Injectable()
export class OrderPrismaRepository implements OrderRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(order: OrderAggregate): Promise<OrderSnapshot> {
    const snapshot = order.toSnapshot();

    await this.prisma.order.upsert({
      where: { orderId: snapshot.orderId },
      update: {
        status: snapshot.status,
        totalAmountCents: snapshot.totalAmountCents,
        invoiceInfo: snapshot.invoiceInfo,
        shippingAddress: snapshot.shippingAddress,
        note: snapshot.note,
        expiresAt: snapshot.expiresAt,
        paidAt: snapshot.paidAt,
        items: snapshot.items
      },
      create: {
        orderId: snapshot.orderId,
        orderNumber: snapshot.orderNumber,
        userId: snapshot.userId,
        status: snapshot.status,
        totalAmountCents: snapshot.totalAmountCents,
        items: snapshot.items,
        invoiceInfo: snapshot.invoiceInfo,
        shippingAddress: snapshot.shippingAddress,
        note: snapshot.note,
        expiresAt: snapshot.expiresAt,
        placedAt: snapshot.placedAt,
        paidAt: snapshot.paidAt
      }
    });

    return snapshot;
  }

  async findById(orderId: string): Promise<OrderAggregate | null> {
    const record = await this.prisma.order.findUnique({ where: { orderId } });
    if (!record) {
      return null;
    }

    return OrderAggregate.hydrate({
      orderId: record.orderId,
      orderNumber: record.orderNumber,
      userId: record.userId,
      status: record.status,
      totalAmountCents: record.totalAmountCents,
      items: (record.items ?? []) as OrderSnapshot['items'],
      shippingAddress: record.shippingAddress as Record<string, unknown>,
      invoiceInfo: record.invoiceInfo as Record<string, unknown>,
      note: record.note ?? undefined,
      expiresAt: record.expiresAt ?? undefined,
      placedAt: record.placedAt,
      paidAt: record.paidAt
    });
  }
}

