import { Module } from '@nestjs/common';
import { CartController } from '../controllers/cart.controller';
import { CartService } from '@application/services/cart.service';
import { CART_REPOSITORY, CartPrismaRepository } from '@domains/cart/cart.repository';
import { CatalogHttpModule } from './catalog-http.module';

@Module({
  imports: [CatalogHttpModule],
  controllers: [CartController],
  providers: [
    CartService,
    {
      provide: CART_REPOSITORY,
      useClass: CartPrismaRepository
    }
  ],
  exports: [CART_REPOSITORY]
})
export class CartHttpModule {}

