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
export class WechatHttpClient implements PaymentHttpClient {
  private readonly client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: process.env.WECHAT_GATEWAY ?? 'https://api.mch.weixin.qq.com',
      timeout: 5000
    });
  }

  async initiatePayment(request: ChannelPaymentRequest): Promise<ChannelPaymentResponse> {
    // TODO: 调用微信支付下单 API
    return {
      credential: {
        appId: process.env.WECHAT_APP_ID,
        mchId: process.env.WECHAT_MCH_ID,
        orderId: request.orderId,
        amount: request.amountCents
      }
    };
  }

  async handleCallback(payload: ChannelCallbackPayload): Promise<PaymentCallbackResult> {
    const body = payload.rawBody as Record<string, unknown> | undefined;
    const eventType = body?.['event_type'];
    const success = eventType === 'TRANSACTION.SUCCESS';
    return {
      success,
      providerTradeNo: (body?.['id'] as string | undefined) ?? undefined,
      errorCode: success ? undefined : (eventType as string | undefined),
      rawPayload: body
    };
  }
}

