import { Injectable } from '@nestjs/common';
import { PrismaService } from '@infrastructure/prisma/prisma.service';
import { PaymentTransaction } from './payment-transaction.entity';
import { PaymentSnapshot, PaymentStatus } from './payment.types';

export const PAYMENT_REPOSITORY = Symbol('PAYMENT_REPOSITORY');

export interface PaymentRepository {
  createPending(payment: PaymentTransaction): Promise<PaymentSnapshot>;
  markSuccess(paymentId: string, providerTradeNo: string, payload?: Record<string, unknown>): Promise<void>;
  findById(paymentId: string): Promise<PaymentTransaction | null>;
}

@Injectable()
export class PaymentPrismaRepository implements PaymentRepository {
  constructor(private readonly prisma: PrismaService) {}

  async createPending(payment: PaymentTransaction): Promise<PaymentSnapshot> {
    const snapshot = payment.toSnapshot();

    await this.prisma.paymentTransaction.create({
      data: {
        paymentId: snapshot.paymentId,
        orderId: snapshot.orderId,
        channel: snapshot.channel,
        amountCents: snapshot.amountCents,
        status: snapshot.status,
        expiresAt: snapshot.expiresAt,
        idempotencyKey: snapshot.idempotencyKey,
        callbackPayload: snapshot.callbackPayload,
        providerTradeNo: snapshot.providerTradeNo
      }
    });

    return snapshot;
  }

  async markSuccess(
    paymentId: string,
    providerTradeNo: string,
    payload?: Record<string, unknown>
  ): Promise<void> {
    await this.prisma.paymentTransaction.update({
      where: { paymentId },
      data: {
        status: PaymentStatus.SUCCESS,
        providerTradeNo,
        callbackPayload: payload ?? undefined
      }
    });
  }

  async findById(paymentId: string): Promise<PaymentTransaction | null> {
    const record = await this.prisma.paymentTransaction.findUnique({ where: { paymentId } });
    if (!record) {
      return null;
    }

    return PaymentTransaction.hydrate({
      paymentId: record.paymentId,
      orderId: record.orderId,
      channel: record.channel as PaymentSnapshot['channel'],
      amountCents: record.amountCents,
      status: record.status as PaymentStatus,
      credential: undefined,
      expiresAt: record.expiresAt ?? undefined,
      providerTradeNo: record.providerTradeNo ?? undefined,
      callbackPayload: (record.callbackPayload as Record<string, unknown>) ?? null,
      idempotencyKey: record.idempotencyKey,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt
    });
  }
}

