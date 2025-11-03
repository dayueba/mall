import { Test } from '@nestjs/testing';
import request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { PaymentHttpModule } from '@interfaces/http/modules/payment-http.module';
import { PaymentCallbackService } from '@application/services/payment-callback.service';

describe('支付回调集成测试', () => {
  let app: INestApplication;
  const callbackStub = {
    handleAlipayCallback: jest.fn(async () => ({ code: 'SUCCESS', message: 'OK' })),
    handleWechatCallback: jest.fn(async () => ({ code: 'SUCCESS', message: 'OK' }))
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [PaymentHttpModule]
    })
      .overrideProvider(PaymentCallbackService)
      .useValue(callbackStub)
      .compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('支付宝回调应返回成功响应', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/payments/callback/alipay')
      .send({ trade_status: 'TRADE_SUCCESS' })
      .expect(200)
      .expect({ code: 'SUCCESS', message: 'OK' });

    expect(callbackStub.handleAlipayCallback).toHaveBeenCalled();
  });

  it('微信回调应返回成功响应', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/payments/callback/wechat')
      .send({ event_type: 'TRANSACTION.SUCCESS' })
      .expect(200)
      .expect({ code: 'SUCCESS', message: 'OK' });

    expect(callbackStub.handleWechatCallback).toHaveBeenCalled();
  });
});

