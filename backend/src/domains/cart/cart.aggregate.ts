import { randomUUID } from 'node:crypto';

const MAX_ITEM_QUANTITY = 99;

export interface CartItemSnapshot {
  itemId: string;
  productId: string;
  skuCode: string;
  quantity: number;
  priceSnapshotCents: number;
  addedAt: Date;
}

export interface CartSnapshot {
  cartId: string;
  userId: string;
  subtotalCents: number;
  version: string;
  updatedAt: Date;
  items: CartItemSnapshot[];
}

interface AddItemPayload {
  productId: string;
  skuCode: string;
  quantity: number;
  priceSnapshotCents: number;
}

export class CartAggregate {
  private constructor(
    private cartId: string,
    private readonly userId: string,
    private items: Map<string, CartItemSnapshot>,
    private subtotalCents: number,
    private version: string,
    private updatedAt: Date
  ) {}

  static createEmpty(userId: string): CartAggregate {
    const now = new Date();
    return new CartAggregate(randomUUID(), userId, new Map(), 0, randomUUID(), now);
  }

  static hydrate(snapshot: CartSnapshot): CartAggregate {
    const itemsMap = new Map(snapshot.items.map((item) => [item.itemId, { ...item }]));
    return new CartAggregate(
      snapshot.cartId,
      snapshot.userId,
      itemsMap,
      snapshot.subtotalCents,
      snapshot.version,
      snapshot.updatedAt
    );
  }

  addItem(payload: AddItemPayload): void {
    const existing = this.findBySku(payload.skuCode);
    if (existing) {
      const updatedQuantity = existing.quantity + payload.quantity;
      this.assertQuantity(updatedQuantity);
      existing.quantity = updatedQuantity;
      existing.priceSnapshotCents = payload.priceSnapshotCents;
      existing.addedAt = new Date();
      this.touch();
    } else {
      this.assertQuantity(payload.quantity);
      const item: CartItemSnapshot = {
        itemId: randomUUID(),
        productId: payload.productId,
        skuCode: payload.skuCode,
        quantity: payload.quantity,
        priceSnapshotCents: payload.priceSnapshotCents,
        addedAt: new Date()
      };
      this.items.set(item.itemId, item);
      this.touch();
    }

    this.recalculateSubtotal();
  }

  updateItemQuantityByItemId(itemId: string, quantity: number): void {
    const item = this.items.get(itemId);
    if (!item) {
      throw new Error(`购物车不存在编号为 ${itemId} 的条目`);
    }

    if (quantity <= 0) {
      this.items.delete(itemId);
    } else {
      this.assertQuantity(quantity);
      item.quantity = quantity;
      item.addedAt = new Date();
      this.items.set(itemId, item);
    }

    this.touch();
    this.recalculateSubtotal();
  }

  removeItem(itemId: string): void {
    if (!this.items.delete(itemId)) {
      throw new Error(`购物车不存在编号为 ${itemId} 的条目`);
    }

    this.touch();
    this.recalculateSubtotal();
  }

  replaceItems(items: Array<Omit<CartItemSnapshot, 'addedAt'>>): void {
    const now = new Date();
    const nextItems = new Map<string, CartItemSnapshot>();
    for (const item of items) {
      this.assertQuantity(item.quantity);
      nextItems.set(item.itemId, {
        ...item,
        addedAt: now
      });
    }

    this.items = nextItems;
    this.touch();
    this.recalculateSubtotal();
  }

  getSnapshot(): CartSnapshot {
    return {
      cartId: this.cartId,
      userId: this.userId,
      subtotalCents: this.subtotalCents,
      version: this.version,
      updatedAt: this.updatedAt,
      items: Array.from(this.items.values()).sort((a, b) => a.addedAt.getTime() - b.addedAt.getTime())
    };
  }

  private findBySku(skuCode: string): CartItemSnapshot | undefined {
    return Array.from(this.items.values()).find((item) => item.skuCode === skuCode);
  }

  private assertQuantity(quantity: number): void {
    if (quantity <= 0) {
      throw new Error('购物车商品数量必须大于 0');
    }
    if (quantity > MAX_ITEM_QUANTITY) {
      throw new Error('购物车同一商品数量不可超过 99');
    }
  }

  private recalculateSubtotal(): void {
    this.subtotalCents = Array.from(this.items.values()).reduce(
      (total, item) => total + item.quantity * item.priceSnapshotCents,
      0
    );
  }

  private touch(): void {
    this.version = randomUUID();
    this.updatedAt = new Date();
  }
}

