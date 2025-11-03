import { CartAggregate } from '@domains/cart/cart.aggregate';

describe('CartAggregate', () => {
  const userId = 'user-1';

  it('添加新商品时应创建唯一项并更新小计', () => {
    const cart = CartAggregate.createEmpty(userId);

    cart.addItem({
      productId: 'prod-1',
      skuCode: 'SKU-001',
      quantity: 2,
      priceSnapshotCents: 9900
    });

    const snapshot = cart.getSnapshot();
    expect(snapshot.items).toHaveLength(1);
    expect(snapshot.items[0].itemId).toBeDefined();
    expect(snapshot.subtotalCents).toBe(19800);
  });

  it('重复添加同一 SKU 时应累加数量但不超过上限', () => {
    const cart = CartAggregate.createEmpty(userId);

    cart.addItem({
      productId: 'prod-1',
      skuCode: 'SKU-001',
      quantity: 95,
      priceSnapshotCents: 1000
    });

    cart.addItem({
      productId: 'prod-1',
      skuCode: 'SKU-001',
      quantity: 4,
      priceSnapshotCents: 1000
    });

    const snapshot = cart.getSnapshot();
    expect(snapshot.items[0].quantity).toBe(99);
    expect(snapshot.subtotalCents).toBe(99000);
  });

  it('更新商品数量为 0 时应自动移除', () => {
    const cart = CartAggregate.hydrate({
      cartId: 'cart-1',
      userId,
      items: [
        {
          itemId: 'item-1',
          productId: 'prod-1',
          skuCode: 'SKU-001',
          quantity: 2,
          priceSnapshotCents: 2000,
          addedAt: new Date('2025-11-01T00:00:00Z')
        }
      ],
      subtotalCents: 4000,
      version: 'v1',
      updatedAt: new Date('2025-11-01T00:00:00Z')
    });

    cart.updateItemQuantityByItemId('item-1', 0);

    const snapshot = cart.getSnapshot();
    expect(snapshot.items).toHaveLength(0);
    expect(snapshot.subtotalCents).toBe(0);
  });

  it('超过数量上限时应抛出错误', () => {
    const cart = CartAggregate.createEmpty(userId);

    expect(() =>
      cart.addItem({
        productId: 'prod-1',
        skuCode: 'SKU-001',
        quantity: 120,
        priceSnapshotCents: 1000
      })
    ).toThrow('购物车同一商品数量不可超过 99');
  });
});

