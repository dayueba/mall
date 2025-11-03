import { Controller, Get, Param, Query } from '@nestjs/common';
import { BrowseCatalogService } from '@application/services/browse-catalog.service';

@Controller('products')
export class CatalogController {
  constructor(private readonly browseCatalogService: BrowseCatalogService) {}

  @Get()
  async listProducts(
    @Query('categoryId') categoryId?: string,
    @Query('keyword') keyword?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string
  ) {
    return this.browseCatalogService.listProducts({
      categoryId,
      keyword,
      page: page ? Number(page) : undefined,
      pageSize: pageSize ? Number(pageSize) : undefined
    });
  }

  @Get(':productId')
  async getProduct(@Param('productId') productId: string) {
    return this.browseCatalogService.getProductDetail(productId);
  }
}

