import { Module } from '@nestjs/common';
import { OrdersController } from '../controllers/orders.controller';
import { CheckoutService } from '@application/services/checkout.service';
import { CartHttpModule } from './cart-http.module';
import { ORDER_REPOSITORY, OrderPrismaRepository } from '@domains/order/order.repository';
import { INVENTORY_SERVICE, InventoryReservationService } from '@domains/catalog/inventory.service';

@Module({
  imports: [CartHttpModule],
  controllers: [OrdersController],
  providers: [
    CheckoutService,
    {
      provide: ORDER_REPOSITORY,
      useClass: OrderPrismaRepository
    },
    {
      provide: INVENTORY_SERVICE,
      useClass: InventoryReservationService
    }
  ],
  exports: [ORDER_REPOSITORY]
})
export class OrderHttpModule {}

