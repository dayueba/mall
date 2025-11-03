import { Test } from '@nestjs/testing';
import request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { OrderHttpModule } from '@interfaces/http/modules/order-http.module';
import { CheckoutService } from '@application/services/checkout.service';

describe('订单提交 API 契约', () => {
  let app: INestApplication;

  const checkoutStub = {
    checkout: jest.fn(async () => ({
      orderId: 'order-1',
      orderNumber: 'NO202311030001',
      totalAmountCents: 3000,
      status: 'pending_payment',
      items: [
        {
          productId: 'prod-1',
          skuCode: 'SKU-001',
          quantity: 2,
          priceSnapshotCents: 1500
        }
      ],
      shippingAddress: {},
      invoiceInfo: {},
      placedAt: new Date(),
      paidAt: null
    }))
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [OrderHttpModule]
    })
      .overrideProvider(CheckoutService)
      .useValue(checkoutStub)
      .compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /api/v1/orders 应返回待支付订单摘要', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/orders')
      .set('x-user-id', 'user-1')
      .send({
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
          title: '张三'
        },
        deliveryOption: 'express'
      })
      .expect(201);

    expect(response.body).toMatchObject({
      orderId: 'order-1',
      orderNumber: 'NO202311030001',
      status: 'pending_payment'
    });
    expect(checkoutStub.checkout).toHaveBeenCalled();
  });
});

