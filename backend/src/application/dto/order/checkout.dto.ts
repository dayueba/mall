import { Type } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsOptional, IsString, ValidateNested } from 'class-validator';

export enum InvoiceType {
  NONE = 'none',
  PERSONAL = 'personal',
  COMPANY = 'company'
}

class AddressDto {
  @IsString()
  @IsNotEmpty()
  province!: string;

  @IsString()
  @IsNotEmpty()
  city!: string;

  @IsString()
  @IsNotEmpty()
  district!: string;

  @IsString()
  @IsNotEmpty()
  detail!: string;

  @IsString()
  @IsNotEmpty()
  contactName!: string;

  @IsString()
  @IsNotEmpty()
  contactPhone!: string;
}

class InvoiceDto {
  @IsEnum(InvoiceType)
  type!: InvoiceType;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  taxNumber?: string;
}

export class CheckoutRequestDto {
  @Type(() => AddressDto)
  @ValidateNested()
  shippingAddress!: AddressDto;

  @Type(() => InvoiceDto)
  @ValidateNested()
  invoice!: InvoiceDto;

  @IsString()
  deliveryOption!: string;

  @IsOptional()
  @IsString()
  note?: string;
}

export interface CheckoutResponseDto {
  orderId: string;
  orderNumber: string;
  status: string;
  totalAmountCents: number;
  expiresAt?: string;
}

