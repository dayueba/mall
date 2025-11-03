import { Global, Module } from '@nestjs/common';
import pino from 'pino';
import { MetricsService } from './metrics.service';

export const APP_LOGGER = 'APP_LOGGER';

@Global()
@Module({
  providers: [
    {
      provide: APP_LOGGER,
      useFactory: () =>
        pino({
          level: process.env.LOG_LEVEL ?? 'info',
          transport:
            process.env.NODE_ENV !== 'production'
              ? {
                  target: 'pino-pretty',
                  options: { singleLine: true }
                }
              : undefined,
          base: { service: 'mall-backend' }
        })
    },
    MetricsService
  ],
  exports: [APP_LOGGER, MetricsService]
})
export class ObservabilityModule {}

