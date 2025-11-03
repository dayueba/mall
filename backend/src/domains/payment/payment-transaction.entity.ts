import { randomUUID } from 'node:crypto';
import { PaymentChannel, PaymentSnapshot, PaymentStatus } from './payment.types';

function generateIdempotencyKey(orderId: string, channel: PaymentChannel): string {
  return `${orderId}-${channel}-${randomUUID()}`;
}

export class PaymentTransaction {
  private constructor(private snapshot: PaymentSnapshot) {}

  static initiate(params: {
    orderId: string;
    channel: PaymentChannel;
    amountCents: number;
    expiresAt?: Date;
  }): PaymentTransaction {
    return new PaymentTransaction({
      paymentId: randomUUID(),
      orderId: params.orderId,
      channel: params.channel,
      amountCents: params.amountCents,
      status: PaymentStatus.INITIATED,
      credential: undefined,
      expiresAt: params.expiresAt,
      providerTradeNo: undefined,
      callbackPayload: null,
      idempotencyKey: generateIdempotencyKey(params.orderId, params.channel),
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }

  static hydrate(snapshot: PaymentSnapshot): PaymentTransaction {
    return new PaymentTransaction({ ...snapshot });
  }

  markSuccess(providerTradeNo: string, callbackPayload?: Record<string, unknown>): void {
    this.snapshot.status = PaymentStatus.SUCCESS;
    this.snapshot.providerTradeNo = providerTradeNo;
    this.snapshot.callbackPayload = callbackPayload ?? this.snapshot.callbackPayload;
    this.touch();
  }

  markFailed(errorCode: string, callbackPayload?: Record<string, unknown>): void {
    this.snapshot.status = PaymentStatus.FAILED;
    this.snapshot.providerTradeNo = errorCode;
    this.snapshot.callbackPayload = callbackPayload ?? this.snapshot.callbackPayload;
    this.touch();
  }

  assignCredential(credential: Record<string, unknown>): void {
    this.snapshot.credential = credential;
    this.touch();
  }

  get status(): PaymentStatus {
    return this.snapshot.status;
  }

  toSnapshot(): PaymentSnapshot {
    return { ...this.snapshot, credential: this.snapshot.credential ?? undefined };
  }

  private touch(): void {
    this.snapshot.updatedAt = new Date();
  }
}

