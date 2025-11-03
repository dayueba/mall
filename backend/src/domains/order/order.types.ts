export type OrderStatus = 'pending_payment' | 'paid' | 'cancelled' | 'refunded';

export interface OrderItemSnapshot {
  productId: string;
  skuCode: string;
  quantity: number;
  priceSnapshotCents: number;
}

export interface OrderSnapshot {
  orderId: string;
  orderNumber: string;
  userId: string;
  status: OrderStatus;
  totalAmountCents: number;
  items: OrderItemSnapshot[];
  shippingAddress: Record<string, unknown>;
  invoiceInfo: Record<string, unknown>;
  note?: string;
  expiresAt?: Date;
  placedAt: Date;
  paidAt?: Date | null;
}

