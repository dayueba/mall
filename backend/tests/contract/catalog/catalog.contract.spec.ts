import { Test } from '@nestjs/testing';
import request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { CatalogHttpModule } from '@interfaces/http/modules/catalog-http.module';
import {
  CATALOG_REPOSITORY,
  CatalogRepository,
  CatalogSearchOptions
} from '@domains/catalog/catalog.repository';

describe('Catalog API 契约', () => {
  let app: INestApplication;

  const repoStub: CatalogRepository = {
    async search(options: CatalogSearchOptions) {
      return {
        items: [
          {
            productId: 'prod-1',
            name: '高山咖啡豆',
            priceCents: 1990,
            available: true,
            thumbnailUrl: 'https://cdn.example.com/prod-1.jpg'
          }
        ],
        page: options.page ?? 1,
        pageSize: options.pageSize ?? 20,
        total: 1
      };
    },
    async findById() {
      return null;
    }
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [CatalogHttpModule]
    })
      .overrideProvider(CATALOG_REPOSITORY)
      .useValue(repoStub)
      .compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/v1/products 应返回分页商品列表', async () => {
    const response = await request(app.getHttpServer()).get('/api/v1/products').expect(200);

    expect(response.body).toEqual({
      page: 1,
      pageSize: 20,
      total: 1,
      items: [
        {
          productId: 'prod-1',
          name: '高山咖啡豆',
          priceCents: 1990,
          available: true,
          thumbnailUrl: 'https://cdn.example.com/prod-1.jpg'
        }
      ]
    });
  });
});

