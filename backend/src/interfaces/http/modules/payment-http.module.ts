import { Module } from '@nestjs/common';
import { PaymentController } from '../controllers/payment.controller';
import { PaymentWebhookController } from '../controllers/payment-webhook.controller';
import { PaymentOrchestratorService } from '@application/services/payment-orchestrator.service';
import { PaymentCallbackService } from '@application/services/payment-callback.service';
import { OrderHttpModule } from './order-http.module';
import { PAYMENT_REPOSITORY, PaymentPrismaRepository } from '@domains/payment/payment.repository';
import { AlipayHttpClient } from '@infrastructure/http-clients/payment/alipay.client';
import { WechatHttpClient } from '@infrastructure/http-clients/payment/wechat.client';

@Module({
  imports: [OrderHttpModule],
  controllers: [PaymentController, PaymentWebhookController],
  providers: [
    PaymentOrchestratorService,
    PaymentCallbackService,
    AlipayHttpClient,
    WechatHttpClient,
    {
      provide: PAYMENT_REPOSITORY,
      useClass: PaymentPrismaRepository
    }
  ]
})
export class PaymentHttpModule {}

