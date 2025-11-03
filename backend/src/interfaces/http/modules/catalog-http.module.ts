import { Module } from '@nestjs/common';
import { CatalogController } from '../controllers/catalog.controller';
import { BrowseCatalogService } from '@application/services/browse-catalog.service';
import { CATALOG_REPOSITORY, CatalogPrismaRepository } from '@domains/catalog/catalog.repository';

@Module({
  controllers: [CatalogController],
  providers: [
    BrowseCatalogService,
    {
      provide: CATALOG_REPOSITORY,
      useClass: CatalogPrismaRepository
    }
  ],
  exports: [BrowseCatalogService, CATALOG_REPOSITORY]
})
export class CatalogHttpModule {}

