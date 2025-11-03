import { Test } from '@nestjs/testing';
import request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { PaymentHttpModule } from '@interfaces/http/modules/payment-http.module';
import { PaymentOrchestratorService } from '@application/services/payment-orchestrator.service';

describe('支付下单 API 契约', () => {
  let app: INestApplication;

  const orchestratorStub = {
    initiatePayment: jest.fn(async () => ({
      paymentId: 'pay-1',
      channel: 'alipay',
      credential: { qrCode: 'mock' },
      expiresAt: new Date().toISOString()
    }))
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [PaymentHttpModule]
    })
      .overrideProvider(PaymentOrchestratorService)
      .useValue(orchestratorStub)
      .compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /api/v1/orders/:orderId/payments 应返回支付凭证', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/orders/order-1/payments')
      .set('x-user-id', 'user-1')
      .send({ channel: 'alipay', returnUrl: 'https://example.com/return' })
      .expect(201);

    expect(response.body).toMatchObject({
      paymentId: 'pay-1',
      channel: 'alipay'
    });
    expect(orchestratorStub.initiatePayment).toHaveBeenCalledWith('order-1', {
      channel: 'alipay',
      returnUrl: 'https://example.com/return'
    });
  });
});

