export enum PaymentChannel {
  ALIPAY = 'alipay',
  WECHAT = 'wechat'
}

export enum PaymentStatus {
  INITIATED = 'initiated',
  SUCCESS = 'success',
  FAILED = 'failed',
  TIMEOUT = 'timeout'
}

export interface PaymentSnapshot {
  paymentId: string;
  orderId: string;
  channel: PaymentChannel;
  amountCents: number;
  status: PaymentStatus;
  credential?: Record<string, unknown>;
  expiresAt?: Date;
  providerTradeNo?: string;
  callbackPayload?: Record<string, unknown> | null;
  idempotencyKey: string;
  createdAt: Date;
  updatedAt: Date;
}

