import { BadRequestException } from '@nestjs/common';
import { CheckoutService } from '@application/services/checkout.service';
import { CartAggregate } from '@domains/cart/cart.aggregate';
import { CheckoutRequestDto } from '@application/dto/order/checkout.dto';
import { OrderAggregate } from '@domains/order/order.aggregate';
import { OrderSnapshot } from '@domains/order/order.types';

describe('CheckoutService', () => {
  const userId = 'user-1';
  let cartRepository: { findByUserId: jest.Mock };
  let orderRepository: { save: jest.Mock };
  let inventoryService: { reserve: jest.Mock };
  let service: CheckoutService;

  beforeEach(() => {
    cartRepository = {
      findByUserId: jest.fn()
    };
    orderRepository = {
      save: jest.fn(async (order: OrderAggregate) => order.toSnapshot())
    } as unknown as { save: jest.Mock };
    inventoryService = {
      reserve: jest.fn(async () => ({ reservationId: 'resv-1' }))
    };

    service = new CheckoutService(
      cartRepository as any,
      orderRepository as any,
      inventoryService as any
    );
  });

  it('应当根据购物车创建待支付订单并锁定库存', async () => {
    const cart = CartAggregate.createEmpty(userId);
    cart.addItem({
      productId: 'prod-1',
      skuCode: 'SKU-001',
      quantity: 2,
      priceSnapshotCents: 1500
    });

    cartRepository.findByUserId.mockResolvedValue(cart);

    const payload: CheckoutRequestDto = {
      shippingAddress: {
        province: '上海',
        city: '上海',
        district: '浦东',
        detail: '世纪大道 1 号',
        contactName: '张三',
        contactPhone: '13800000000'
      },
      invoice: {
        type: 'personal',
        title: '张三',
        taxNumber: 'NA'
      },
      deliveryOption: 'express',
      note: '请周末送达'
    };

    const snapshot = (await service.checkout(userId, payload)) as OrderSnapshot;

    expect(snapshot.status).toBe('pending_payment');
    expect(snapshot.totalAmountCents).toBe(3000);
    expect(inventoryService.reserve).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ skuCode: 'SKU-001', quantity: 2 })
      ])
    );
    expect(orderRepository.save).toHaveBeenCalled();
  });

  it('购物车为空时应抛出错误', async () => {
    cartRepository.findByUserId.mockResolvedValue(CartAggregate.createEmpty(userId));

    await expect(
      service.checkout(userId, {
        shippingAddress: {
          province: '上海',
          city: '上海',
          district: '浦东',
          detail: '世纪大道 1 号',
          contactName: '张三',
          contactPhone: '13800000000'
        },
        invoice: {
          type: 'personal',
          title: '张三',
          taxNumber: 'NA'
        },
        deliveryOption: 'express'
      })
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});

