import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { CART_REPOSITORY, CartRepository } from '@domains/cart/cart.repository';
import { CartAggregate } from '@domains/cart/cart.aggregate';
import {
  CATALOG_REPOSITORY,
  CatalogRepository
} from '@domains/catalog/catalog.repository';
import { CartItemInputDto, CartResponseDto, CartUpsertRequestDto } from '../dto/cart/cart.dto';

@Injectable()
export class CartService {
  constructor(
    @Inject(CART_REPOSITORY) private readonly cartRepository: CartRepository,
    @Inject(CATALOG_REPOSITORY) private readonly catalogRepository: CatalogRepository
  ) {}

  async getCart(userId: string): Promise<CartResponseDto> {
    const cart = await this.ensureCart(userId);
    return this.toResponse(cart.getSnapshot());
  }

  async addItem(userId: string, payload: CartItemInputDto): Promise<CartResponseDto> {
    const cart = await this.ensureCart(userId);
    const product = await this.catalogRepository.findById(payload.productId);
    if (!product) {
      throw new NotFoundException('商品不存在或已下架');
    }

    const detail = product.toDetail();
    try {
      cart.addItem({
        productId: payload.productId,
        skuCode: payload.skuCode,
        quantity: payload.quantity,
        priceSnapshotCents: detail.priceCents
      });
    } catch (error) {
      throw this.normalizeCartError(error);
    }

    await this.cartRepository.save(cart);
    return this.toResponse(cart.getSnapshot());
  }

  async replaceCart(userId: string, payload: CartUpsertRequestDto): Promise<CartResponseDto> {
    const cart = await this.ensureCart(userId);
    const itemsMap = new Map<
      string,
      {
        itemId: string;
        productId: string;
        skuCode: string;
        quantity: number;
        priceSnapshotCents: number;
      }
    >();

    for (const input of payload.items) {
      const product = await this.catalogRepository.findById(input.productId);
      if (!product) {
        throw new NotFoundException(`商品 ${input.productId} 不可用`);
      }
      const detail = product.toDetail();
      const existing = itemsMap.get(input.skuCode);
      if (existing) {
        const nextQuantity = existing.quantity + input.quantity;
        if (nextQuantity > 99) {
          throw new Error('购物车同一商品数量不可超过 99');
        }
        existing.quantity = nextQuantity;
      } else {
        itemsMap.set(input.skuCode, {
          itemId: randomUUID(),
          productId: input.productId,
          skuCode: input.skuCode,
          quantity: input.quantity,
          priceSnapshotCents: detail.priceCents
        });
      }
    }

    try {
      cart.replaceItems(Array.from(itemsMap.values()));
    } catch (error) {
      throw this.normalizeCartError(error);
    }
    await this.cartRepository.save(cart);
    return this.toResponse(cart.getSnapshot());
  }

  async updateItemQuantity(userId: string, itemId: string, quantity: number): Promise<CartResponseDto> {
    const cart = await this.ensureCart(userId);
    try {
      cart.updateItemQuantityByItemId(itemId, quantity);
    } catch (error) {
      throw this.normalizeCartError(error);
    }
    await this.cartRepository.save(cart);
    return this.toResponse(cart.getSnapshot());
  }

  async removeItem(userId: string, itemId: string): Promise<void> {
    const cart = await this.ensureCart(userId);
    try {
      cart.removeItem(itemId);
    } catch (error) {
      throw this.normalizeCartError(error);
    }
    await this.cartRepository.save(cart);
  }

  private async ensureCart(userId: string): Promise<CartAggregate> {
    const existing = await this.cartRepository.findByUserId(userId);
    if (existing) {
      return existing;
    }

    const fresh = CartAggregate.createEmpty(userId);
    await this.cartRepository.save(fresh);
    return fresh;
  }

  private toResponse(snapshot: ReturnType<CartAggregate['getSnapshot']>): CartResponseDto {
    return {
      cartId: snapshot.cartId,
      subtotalCents: snapshot.subtotalCents,
      updatedAt: snapshot.updatedAt.toISOString(),
      items: snapshot.items.map((item) => ({
        itemId: item.itemId,
        productId: item.productId,
        skuCode: item.skuCode,
        quantity: item.quantity,
        priceSnapshotCents: item.priceSnapshotCents,
        addedAt: item.addedAt.toISOString()
      }))
    };
  }

  private normalizeCartError(error: unknown): Error {
    if (error instanceof Error) {
      if (error.message.includes('不存在')) {
        return new NotFoundException(error.message);
      }
      if (error.message.includes('数量')) {
        return new BadRequestException(error.message);
      }
    }
    return error instanceof Error ? error : new Error('购物车操作失败');
  }
}

