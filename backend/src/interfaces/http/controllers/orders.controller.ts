import {
  Controller,
  Get,
  Headers,
  HttpCode,
  Param,
  Post,
  Body,
  Inject,
  NotFoundException
} from '@nestjs/common';
import { CheckoutService } from '@application/services/checkout.service';
import { CheckoutRequestDto, CheckoutResponseDto } from '@application/dto/order/checkout.dto';
import { ORDER_REPOSITORY, OrderRepository } from '@domains/order/order.repository';

@Controller('orders')
export class OrdersController {
  constructor(
    private readonly checkoutService: CheckoutService,
    @Inject(ORDER_REPOSITORY) private readonly orderRepository: OrderRepository
  ) {}

  private resolveUserId(userId?: string): string {
    return userId && userId.length > 0 ? userId : 'demo-user';
  }

  @Post()
  @HttpCode(201)
  async submitOrder(
    @Body() payload: CheckoutRequestDto,
    @Headers('x-user-id') userId?: string
  ): Promise<CheckoutResponseDto> {
    const snapshot = await this.checkoutService.checkout(this.resolveUserId(userId), payload);
    return {
      orderId: snapshot.orderId,
      orderNumber: snapshot.orderNumber,
      status: snapshot.status,
      totalAmountCents: snapshot.totalAmountCents,
      expiresAt: snapshot.expiresAt?.toISOString()
    };
  }

  @Get(':orderId')
  async getOrder(
    @Param('orderId') orderId: string,
    @Headers('x-user-id') userId?: string
  ) {
    const order = await this.orderRepository.findById(orderId);
    if (!order) {
      throw new NotFoundException('订单不存在');
    }
    const snapshot = order.toSnapshot();
    return {
      orderId: snapshot.orderId,
      orderNumber: snapshot.orderNumber,
      status: snapshot.status,
      totalAmountCents: snapshot.totalAmountCents,
      items: snapshot.items,
      shippingAddress: snapshot.shippingAddress,
      invoice: snapshot.invoiceInfo,
      expiresAt: snapshot.expiresAt?.toISOString(),
      paidAt: snapshot.paidAt?.toISOString() ?? null
    };
  }
}

