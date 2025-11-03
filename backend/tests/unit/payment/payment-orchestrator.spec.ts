import { BadRequestException } from '@nestjs/common';
import { PaymentOrchestratorService } from '@application/services/payment-orchestrator.service';
import { OrderAggregate } from '@domains/order/order.aggregate';
import { PaymentChannel } from '@domains/payment/payment.types';

describe('PaymentOrchestratorService', () => {
  let service: PaymentOrchestratorService;
  let orderRepository: { findById: jest.Mock };
  let paymentRepository: { createPending: jest.Mock; markSuccess: jest.Mock };
  let alipayClient: { initiatePayment: jest.Mock };
  let wechatClient: { initiatePayment: jest.Mock };

  beforeEach(() => {
    orderRepository = {
      findById: jest.fn()
    };
    paymentRepository = {
      createPending: jest.fn(async (_, snapshot) => snapshot),
      markSuccess: jest.fn()
    };
    alipayClient = {
      initiatePayment: jest.fn(async () => ({ credential: { qrCode: 'mock' } }))
    };
    wechatClient = {
      initiatePayment: jest.fn()
    };

    service = new PaymentOrchestratorService(
      orderRepository as any,
      paymentRepository as any,
      alipayClient as any,
      wechatClient as any
    );
  });

  it('应根据渠道发起支付并返回凭证', async () => {
    const order = OrderAggregate.create({
      userId: 'user-1',
      items: [
        {
          productId: 'prod-1',
          skuCode: 'SKU-001',
          quantity: 1,
          priceSnapshotCents: 1500
        }
      ],
      shippingAddress: {},
      invoiceInfo: {},
      note: 'test'
    });
    orderRepository.findById.mockResolvedValue(order);

    const response = await service.initiatePayment('order-1', {
      channel: PaymentChannel.ALIPAY,
      returnUrl: 'https://example.com/return'
    });

    expect(alipayClient.initiatePayment).toHaveBeenCalled();
    expect(response.paymentId).toBeDefined();
    expect(response.channel).toBe('alipay');
  });

  it('订单不存在时应抛出错误', async () => {
    orderRepository.findById.mockResolvedValue(null);

    await expect(
      service.initiatePayment('order-absent', {
        channel: PaymentChannel.ALIPAY
      })
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});

