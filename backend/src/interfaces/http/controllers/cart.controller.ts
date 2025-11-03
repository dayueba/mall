import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  Param,
  Patch,
  Post,
  Put
} from '@nestjs/common';
import { CartService } from '@application/services/cart.service';
import {
  CartItemInputDto,
  CartResponseDto,
  CartUpdateQuantityDto,
  CartUpsertRequestDto
} from '@application/dto/cart/cart.dto';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  getCart(@Headers('x-user-id') userId?: string): Promise<CartResponseDto> {
    return this.cartService.getCart(this.resolveUserId(userId));
  }

  @Put()
  replaceCart(
    @Body() payload: CartUpsertRequestDto,
    @Headers('x-user-id') userId?: string
  ): Promise<CartResponseDto> {
    return this.cartService.replaceCart(this.resolveUserId(userId), payload);
  }

  @Post('items')
  @HttpCode(201)
  addItem(
    @Body() payload: CartItemInputDto,
    @Headers('x-user-id') userId?: string
  ): Promise<CartResponseDto> {
    return this.cartService.addItem(this.resolveUserId(userId), payload);
  }

  @Patch('items/:itemId')
  updateItem(
    @Param('itemId') itemId: string,
    @Body() payload: CartUpdateQuantityDto,
    @Headers('x-user-id') userId?: string
  ): Promise<CartResponseDto> {
    return this.cartService.updateItemQuantity(this.resolveUserId(userId), itemId, payload.quantity);
  }

  @Delete('items/:itemId')
  @HttpCode(204)
  async removeItem(
    @Param('itemId') itemId: string,
    @Headers('x-user-id') userId?: string
  ): Promise<void> {
    await this.cartService.removeItem(this.resolveUserId(userId), itemId);
  }

  private resolveUserId(headerValue?: string): string {
    return headerValue && headerValue.length > 0 ? headerValue : 'demo-user';
  }
}

