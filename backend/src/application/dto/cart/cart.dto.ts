import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  Min,
  ValidateNested
} from 'class-validator';

export class CartItemInputDto {
  @IsUUID()
  productId!: string;

  @IsString()
  @Matches(/^[A-Za-z0-9_-]+$/)
  skuCode!: string;

  @IsInt()
  @Min(1)
  @Max(99)
  quantity!: number;
}

export class CartUpsertRequestDto {
  @IsArray()
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => CartItemInputDto)
  items!: CartItemInputDto[];

  @IsOptional()
  @IsString()
  version?: string;
}

export class CartUpdateQuantityDto {
  @IsInt()
  @Min(0)
  @Max(99)
  quantity!: number;
}

export interface CartResponseDto {
  cartId: string;
  subtotalCents: number;
  updatedAt: string;
  items: Array<{
    itemId: string;
    productId: string;
    skuCode: string;
    quantity: number;
    priceSnapshotCents: number;
    addedAt: string;
  }>;
}

