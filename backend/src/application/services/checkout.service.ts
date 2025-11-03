import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { CART_REPOSITORY, CartRepository } from '@domains/cart/cart.repository';
import { OrderAggregate } from '@domains/order/order.aggregate';
import { ORDER_REPOSITORY, OrderRepository } from '@domains/order/order.repository';
import { INVENTORY_SERVICE, InventoryService } from '@domains/catalog/inventory.service';
import { CheckoutRequestDto, InvoiceType } from '../dto/order/checkout.dto';
import { OrderSnapshot } from '@domains/order/order.types';

@Injectable()
export class CheckoutService {
  constructor(
    @Inject(CART_REPOSITORY) private readonly cartRepository: CartRepository,
    @Inject(ORDER_REPOSITORY) private readonly orderRepository: OrderRepository,
    @Inject(INVENTORY_SERVICE) private readonly inventoryService: InventoryService
  ) {}

  async checkout(userId: string, payload: CheckoutRequestDto): Promise<OrderSnapshot> {
    const cart = await this.cartRepository.findByUserId(userId);
    if (!cart) {
      throw new BadRequestException('购物车为空，无法结算');
    }

    const cartSnapshot = cart.getSnapshot();
    if (cartSnapshot.items.length === 0) {
      throw new BadRequestException('购物车为空，无法结算');
    }

    const orderItems = cartSnapshot.items.map((item) => ({
      productId: item.productId,
      skuCode: item.skuCode,
      quantity: item.quantity,
      priceSnapshotCents: item.priceSnapshotCents
    }));

    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    const order = OrderAggregate.create({
      userId,
      items: orderItems,
      shippingAddress: payload.shippingAddress,
      invoiceInfo: {
        ...payload.invoice,
        type: payload.invoice.type ?? InvoiceType.NONE
      },
      note: payload.note,
      expiresAt
    });

    await this.inventoryService.reserve(order.toSnapshot().orderId, orderItems.map((item) => ({
      skuCode: item.skuCode,
      quantity: item.quantity,
      productId: item.productId
    })));

    return this.orderRepository.save(order);
  }
}

