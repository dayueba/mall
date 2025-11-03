export interface ChannelPaymentRequest {
  orderId: string;
  amountCents: number;
  returnUrl?: string;
  metadata?: Record<string, unknown>;
}

export interface ChannelPaymentResponse {
  credential: Record<string, unknown>;
  expiresAt?: Date;
}

export interface ChannelCallbackPayload {
  rawBody: unknown;
  headers: Record<string, string | string[]>;
}

export interface PaymentCallbackResult {
  success: boolean;
  providerTradeNo?: string;
  errorCode?: string;
  rawPayload?: unknown;
}

export interface PaymentHttpClient {
  initiatePayment(request: ChannelPaymentRequest): Promise<ChannelPaymentResponse>;
  handleCallback(payload: ChannelCallbackPayload): Promise<PaymentCallbackResult>;
}

