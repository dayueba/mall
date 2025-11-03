import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { ORDER_REPOSITORY, OrderRepository } from '@domains/order/order.repository';
import { PaymentTransaction } from '@domains/payment/payment-transaction.entity';
import { PaymentChannel } from '@domains/payment/payment.types';
import { PAYMENT_REPOSITORY, PaymentRepository } from '@domains/payment/payment.repository';
import { PaymentInitRequestDto, PaymentInitResponseDto } from '../dto/payment/payment.dto';
import { AlipayHttpClient } from '@infrastructure/http-clients/payment/alipay.client';
import { WechatHttpClient } from '@infrastructure/http-clients/payment/wechat.client';

@Injectable()
export class PaymentOrchestratorService {
  constructor(
    @Inject(ORDER_REPOSITORY) private readonly orderRepository: OrderRepository,
    @Inject(PAYMENT_REPOSITORY) private readonly paymentRepository: PaymentRepository,
    private readonly alipayClient: AlipayHttpClient,
    private readonly wechatClient: WechatHttpClient
  ) {}

  async initiatePayment(orderId: string, payload: PaymentInitRequestDto): Promise<PaymentInitResponseDto> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) {
      throw new BadRequestException('订单不存在');
    }

    const snapshot = order.toSnapshot();
    if (snapshot.status !== 'pending_payment') {
      throw new BadRequestException('订单状态不允许发起支付');
    }

    const payment = PaymentTransaction.initiate({
      orderId: snapshot.orderId,
      channel: payload.channel,
      amountCents: snapshot.totalAmountCents,
      expiresAt: snapshot.expiresAt
    });

    const client = this.resolveClient(payload.channel);
    const channelResponse = await client.initiatePayment({
      orderId: snapshot.orderId,
      amountCents: snapshot.totalAmountCents,
      returnUrl: payload.returnUrl,
      metadata: {
        orderNumber: snapshot.orderNumber
      }
    });

    payment.assignCredential(channelResponse.credential);
    await this.paymentRepository.createPending(payment);

    const persisted = payment.toSnapshot();
    return {
      paymentId: persisted.paymentId,
      channel: payload.channel,
      credential: channelResponse.credential,
      expiresAt: persisted.expiresAt?.toISOString()
    };
  }

  private resolveClient(channel: PaymentChannel) {
    switch (channel) {
      case PaymentChannel.ALIPAY:
        return this.alipayClient;
      case PaymentChannel.WECHAT:
        return this.wechatClient;
      default:
        throw new BadRequestException(`不支持的支付渠道 ${channel}`);
    }
  }
}

