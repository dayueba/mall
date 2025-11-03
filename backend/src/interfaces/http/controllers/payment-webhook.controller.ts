import { Body, Controller, Post } from '@nestjs/common';
import { PaymentCallbackService } from '@application/services/payment-callback.service';

@Controller('payments/callback')
export class PaymentWebhookController {
  constructor(private readonly callbackService: PaymentCallbackService) {}

  @Post('alipay')
  handleAlipay(@Body() payload: Record<string, unknown>) {
    return this.callbackService.handleAlipayCallback(payload);
  }

  @Post('wechat')
  handleWechat(@Body() payload: Record<string, unknown>) {
    return this.callbackService.handleWechatCallback(payload);
  }
}

