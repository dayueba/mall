import { Inject, Injectable } from '@nestjs/common';
import { PAYMENT_REPOSITORY, PaymentRepository } from '@domains/payment/payment.repository';
import { PaymentCallbackAck } from '../dto/payment/payment.dto';

@Injectable()
export class PaymentCallbackService {
  constructor(@Inject(PAYMENT_REPOSITORY) private readonly paymentRepository: PaymentRepository) {}

  async handleAlipayCallback(payload: Record<string, unknown>): Promise<PaymentCallbackAck> {
    const paymentId = (payload['out_trade_no'] as string) ?? '';
    if (paymentId) {
      await this.paymentRepository.markSuccess(paymentId, String(payload['trade_no'] ?? '')); // 简化处理
    }
    return { code: 'SUCCESS', message: 'OK' };
  }

  async handleWechatCallback(payload: Record<string, unknown>): Promise<PaymentCallbackAck> {
    const paymentId = (payload['id'] as string) ?? '';
    if (paymentId) {
      await this.paymentRepository.markSuccess(paymentId, paymentId);
    }
    return { code: 'SUCCESS', message: 'OK' };
  }
}

