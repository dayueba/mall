import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  CATALOG_REPOSITORY,
  CatalogRepository,
  CatalogSearchOptions
} from '@domains/catalog/catalog.repository';

@Injectable()
export class BrowseCatalogService {
  constructor(@Inject(CATALOG_REPOSITORY) private readonly catalogRepository: CatalogRepository) {}

  async listProducts(options: CatalogSearchOptions) {
    return this.catalogRepository.search(options);
  }

  async getProductDetail(productId: string) {
    const product = await this.catalogRepository.findById(productId);
    if (!product) {
      throw new NotFoundException('商品不存在');
    }

    return product.toDetail();
  }
}

