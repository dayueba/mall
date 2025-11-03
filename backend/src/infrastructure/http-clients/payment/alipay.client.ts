import axios, { AxiosInstance } from 'axios';
import { Injectable } from '@nestjs/common';
import {
  ChannelCallbackPayload,
  ChannelPaymentRequest,
  ChannelPaymentResponse,
  PaymentCallbackResult,
  PaymentHttpClient
} from './payment-http.client';

@Injectable()
export class AlipayHttpClient implements PaymentHttpClient {
  private readonly client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: process.env.ALIPAY_GATEWAY ?? 'https://openapi.alipay.com/gateway.do',
      timeout: 5000
    });
  }

  async initiatePayment(request: ChannelPaymentRequest): Promise<ChannelPaymentResponse> {
    // TODO: 集成支付宝统一下单接口
    return {
      credential: {
        method: 'alipay.trade.create',
        orderId: request.orderId,
        amount: request.amountCents,
        returnUrl: request.returnUrl
      }
    };
  }

  async handleCallback(payload: ChannelCallbackPayload): Promise<PaymentCallbackResult> {
    // TODO: 验签逻辑
    const body = payload.rawBody as Record<string, unknown> | undefined;
    const tradeStatus = body?.['trade_status'];
    const success = tradeStatus === 'TRADE_SUCCESS';
    return {
      success,
      providerTradeNo: (body?.['trade_no'] as string | undefined) ?? undefined,
      errorCode: success ? undefined : (tradeStatus as string | undefined),
      rawPayload: body
    };
  }
}

