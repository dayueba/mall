import { randomUUID } from 'node:crypto';
import { OrderItemSnapshot, OrderSnapshot, OrderStatus } from './order.types';

function computeOrderNumber(): string {
  const now = new Date();
  const timestamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate()
  ).padStart(2, '0')}${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(
    2,
    '0'
  )}${String(now.getSeconds()).padStart(2, '0')}`;
  const suffix = Math.floor(Math.random() * 9000 + 1000);
  return `NO${timestamp}${suffix}`;
}

function ensureItems(items: OrderItemSnapshot[]): void {
  if (items.length === 0) {
    throw new Error('订单必须包含至少一件商品');
  }
}

export class OrderAggregate {
  private constructor(private snapshot: OrderSnapshot) {}

  static create(params: {
    userId: string;
    items: OrderItemSnapshot[];
    shippingAddress: Record<string, unknown>;
    invoiceInfo: Record<string, unknown>;
    note?: string;
    expiresAt?: Date;
  }): OrderAggregate {
    ensureItems(params.items);
    const totalAmountCents = params.items.reduce(
      (sum, item) => sum + item.priceSnapshotCents * item.quantity,
      0
    );

    const snapshot: OrderSnapshot = {
      orderId: randomUUID(),
      orderNumber: computeOrderNumber(),
      userId: params.userId,
      status: 'pending_payment',
      totalAmountCents,
      items: params.items,
      shippingAddress: params.shippingAddress,
      invoiceInfo: params.invoiceInfo,
      note: params.note,
      expiresAt: params.expiresAt,
      placedAt: new Date(),
      paidAt: null
    };

    return new OrderAggregate(snapshot);
  }

  static hydrate(snapshot: OrderSnapshot): OrderAggregate {
    ensureItems(snapshot.items);
    return new OrderAggregate({ ...snapshot });
  }

  markPaid(): void {
    if (this.snapshot.status !== 'pending_payment') {
      throw new Error('只有待支付订单可以标记为已支付');
    }
    this.snapshot.status = 'paid';
    this.snapshot.paidAt = new Date();
  }

  cancel(reason?: string): void {
    if (this.snapshot.status !== 'pending_payment') {
      throw new Error('只有待支付订单可以取消');
    }
    this.snapshot.status = 'cancelled';
    this.snapshot.note = reason ?? this.snapshot.note;
  }

  get status(): OrderStatus {
    return this.snapshot.status;
  }

  toSnapshot(): OrderSnapshot {
    return { ...this.snapshot, items: [...this.snapshot.items] };
  }
}

