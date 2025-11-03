import { IsEnum, IsOptional, IsString } from 'class-validator';
import { PaymentChannel } from '@domains/payment/payment.types';

export class PaymentInitRequestDto {
  @IsEnum(PaymentChannel)
  channel!: PaymentChannel;

  @IsOptional()
  @IsString()
  returnUrl?: string;
}

export interface PaymentInitResponseDto {
  paymentId: string;
  channel: PaymentChannel;
  credential: Record<string, unknown>;
  expiresAt?: string;
}

export interface PaymentCallbackAck {
  code: string;
  message: string;
}

