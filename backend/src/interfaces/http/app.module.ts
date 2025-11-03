import { Module } from '@nestjs/common';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '@infrastructure/prisma/prisma.module';
import { ObservabilityModule } from '@infrastructure/observability/observability.module';
import { HttpErrorFilter } from './filters/http-exception.filter';
import { AppValidationPipe } from './pipes/validation.pipe';
import { CatalogHttpModule } from './modules/catalog-http.module';
import { CartHttpModule } from './modules/cart-http.module';
import { OrderHttpModule } from './modules/order-http.module';
import { PaymentHttpModule } from './modules/payment-http.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    ObservabilityModule,
    CatalogHttpModule,
    CartHttpModule,
    OrderHttpModule,
    PaymentHttpModule
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: HttpErrorFilter
    },
    {
      provide: APP_PIPE,
      useClass: AppValidationPipe
    }
  ]
})
export class AppModule {}

