import { Body, Controller, Headers, HttpCode, Param, Post } from '@nestjs/common';
import { PaymentOrchestratorService } from '@application/services/payment-orchestrator.service';
import { PaymentInitRequestDto, PaymentInitResponseDto } from '@application/dto/payment/payment.dto';

@Controller('orders/:orderId/payments')
export class PaymentController {
  constructor(private readonly orchestratorService: PaymentOrchestratorService) {}

  private resolveUserId(userId?: string): string {
    return userId && userId.length > 0 ? userId : 'demo-user';
  }

  @Post()
  @HttpCode(201)
  initiatePayment(
    @Param('orderId') orderId: string,
    @Body() payload: PaymentInitRequestDto,
    @Headers('x-user-id') userId?: string
  ): Promise<PaymentInitResponseDto> {
    // 当前示例未使用用户信息，仅保留占位以便未来校验
    this.resolveUserId(userId);
    return this.orchestratorService.initiatePayment(orderId, payload);
  }
}

