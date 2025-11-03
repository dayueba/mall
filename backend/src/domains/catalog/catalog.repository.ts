import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '@infrastructure/prisma/prisma.service';
import { Product } from './product.entity';

function asStringArray(value: Prisma.JsonValue | null | undefined): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string');
  }
  return [];
}

function asSpecificationArray(
  value: Prisma.JsonValue | null | undefined
): Array<{ name: string; value: string }> {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
    .map((item) => ({
      name: typeof item.name === 'string' ? item.name : '',
      value: typeof item.value === 'string' ? item.value : ''
    }));
}

export const CATALOG_REPOSITORY = Symbol('CATALOG_REPOSITORY');

export interface CatalogSearchOptions {
  keyword?: string;
  categoryId?: string;
  page?: number;
  pageSize?: number;
}

export interface CatalogSearchResult {
  items: Array<ReturnType<Product['toSummary']>>;
  total: number;
  page: number;
  pageSize: number;
}

export interface CatalogRepository {
  search(options: CatalogSearchOptions): Promise<CatalogSearchResult>;
  findById(productId: string): Promise<Product | null>;
}

@Injectable()
export class CatalogPrismaRepository implements CatalogRepository {
  constructor(private readonly prisma: PrismaService) {}

  async search(options: CatalogSearchOptions): Promise<CatalogSearchResult> {
    const page = options.page && options.page > 0 ? options.page : 1;
    const pageSize = options.pageSize && options.pageSize > 0 ? options.pageSize : 20;
    const where: Prisma.ProductWhereInput = {
      status: 'active',
      ...(options.categoryId ? { categoryId: options.categoryId } : {}),
      ...(options.keyword
        ? {
            OR: [
              { name: { contains: options.keyword, mode: 'insensitive' } },
              { description: { contains: options.keyword, mode: 'insensitive' } }
            ]
          }
        : {})
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        orderBy: { updatedAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize
      }),
      this.prisma.product.count({ where })
    ]);

    const summaries = items.map((item) =>
      new Product({
        productId: item.productId,
        name: item.name,
        description: item.description ?? undefined,
        priceCents: item.priceCents,
        status: item.status as 'active' | 'inactive',
        media: asStringArray(item.media),
        specifications: asSpecificationArray(item.specifications),
        available: true
      }).toSummary()
    );

    return {
      items: summaries,
      total,
      page,
      pageSize
    };
  }

  async findById(productId: string): Promise<Product | null> {
    const product = await this.prisma.product.findUnique({
      where: { productId },
      include: {
        inventories: true
      }
    });

    if (!product) {
      return null;
    }

    return new Product(
      {
        productId: product.productId,
        name: product.name,
        description: product.description ?? undefined,
        priceCents: product.priceCents,
        status: product.status as 'active' | 'inactive',
        media: asStringArray(product.media),
        specifications: asSpecificationArray(product.specifications),
        available: product.status === 'active'
      },
      product.inventories.map((inventory) => ({
        skuCode: inventory.skuCode,
        availableQty: inventory.availableQty
      }))
    );
  }
}

