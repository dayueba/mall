import { Injectable } from '@nestjs/common';
import { CartAggregate, CartSnapshot } from './cart.aggregate';
import { PrismaService } from '@infrastructure/prisma/prisma.service';

export const CART_REPOSITORY = Symbol('CART_REPOSITORY');

export interface CartRepository {
  findByUserId(userId: string): Promise<CartAggregate | null>;
  save(cart: CartAggregate): Promise<void>;
}

@Injectable()
export class CartPrismaRepository implements CartRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByUserId(userId: string): Promise<CartAggregate | null> {
    const cart = await this.prisma.cart.findUnique({
      where: { userId },
      include: { items: true }
    });

    if (!cart) {
      return null;
    }

    return CartAggregate.hydrate({
      cartId: cart.cartId,
      userId: cart.userId,
      subtotalCents: cart.subtotalCents,
      version: cart.version,
      updatedAt: cart.updatedAt,
      items: cart.items.map((item) => ({
        itemId: item.itemId,
        productId: item.productId,
        skuCode: item.skuCode,
        quantity: item.quantity,
        priceSnapshotCents: item.priceSnapshotCents,
        addedAt: item.addedAt
      }))
    });
  }

  async save(cart: CartAggregate): Promise<void> {
    const snapshot = cart.getSnapshot();
    await this.persistSnapshot(snapshot);
  }

  private async persistSnapshot(snapshot: CartSnapshot): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const existing = await tx.cart.findUnique({ where: { userId: snapshot.userId } });
      if (!existing) {
        await tx.cart.create({
          data: {
            cartId: snapshot.cartId,
            userId: snapshot.userId,
            subtotalCents: snapshot.subtotalCents,
            version: snapshot.version,
            updatedAt: snapshot.updatedAt,
            createdAt: snapshot.updatedAt,
            ...(snapshot.items.length
              ? {
                  items: {
                    createMany: {
                      data: snapshot.items.map((item) => ({
                        itemId: item.itemId,
                        cartId: snapshot.cartId,
                        productId: item.productId,
                        skuCode: item.skuCode,
                        quantity: item.quantity,
                        priceSnapshotCents: item.priceSnapshotCents,
                        addedAt: item.addedAt
                      }))
                    }
                  }
                }
              : {})
          }
        });
      } else {
        await tx.cart.update({
          where: { cartId: existing.cartId },
          data: {
            subtotalCents: snapshot.subtotalCents,
            version: snapshot.version,
            updatedAt: snapshot.updatedAt
          }
        });
      }

      const keepItemIds = snapshot.items.map((item) => item.itemId);
      if (keepItemIds.length > 0) {
        await tx.cartItem.deleteMany({
          where: {
            cartId: snapshot.cartId,
            itemId: { notIn: keepItemIds }
          }
        });
      } else {
        await tx.cartItem.deleteMany({ where: { cartId: snapshot.cartId } });
      }

      for (const item of snapshot.items) {
        await tx.cartItem.upsert({
          where: { itemId: item.itemId },
          update: {
            skuCode: item.skuCode,
            quantity: item.quantity,
            priceSnapshotCents: item.priceSnapshotCents,
            addedAt: item.addedAt
          },
          create: {
            itemId: item.itemId,
            cartId: snapshot.cartId,
            productId: item.productId,
            skuCode: item.skuCode,
            quantity: item.quantity,
            priceSnapshotCents: item.priceSnapshotCents,
            addedAt: item.addedAt
          }
        });
      }
    });
  }
}

