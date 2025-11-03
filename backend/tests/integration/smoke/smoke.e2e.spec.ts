import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AppModule } from '@interfaces/http/app.module';
import { PrismaService } from '@infrastructure/prisma/prisma.service';

describe('冒烟测试', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const prismaStub: Partial<PrismaService> = {
      $connect: jest.fn().mockResolvedValue(undefined),
      $disconnect: jest.fn().mockResolvedValue(undefined),
      $transaction: jest.fn(async (cb) => cb(prismaStub as any)),
      cart: {
        findUnique: jest.fn().mockResolvedValue(null),
        create: jest.fn(),
        update: jest.fn(),
        upsert: jest.fn()
      } as any,
      cartItem: {
        deleteMany: jest.fn(),
        upsert: jest.fn()
      } as any,
      product: {
        findMany: jest.fn().mockResolvedValue([]),
        count: jest.fn().mockResolvedValue(0),
        findUnique: jest.fn().mockResolvedValue(null),
        create: jest.fn()
      } as any,
      inventory: {
        findUnique: jest.fn().mockResolvedValue({
          inventoryId: 'inv-1',
          availableQty: 10,
          reservedQty: 0
        }),
        findFirst: jest.fn().mockResolvedValue(null),
        update: jest.fn(),
        create: jest.fn()
      } as any,
      inventoryReservation: {
        create: jest.fn(),
        findMany: jest.fn().mockResolvedValue([])
      } as any,
      order: {
        upsert: jest.fn(),
        findUnique: jest.fn().mockResolvedValue(null)
      } as any,
      paymentTransaction: {
        create: jest.fn(),
        update: jest.fn(),
        findUnique: jest.fn().mockResolvedValue(null)
      } as any
    };

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule]
    })
      .overrideProvider(PrismaService)
      .useValue(prismaStub)
      .compile();

    app = moduleRef.createNestApplication();
    await app.init();
  }, 20000);

  afterAll(async () => {
    await app.close();
  });

  it('应用可以成功启动', () => {
    expect(app).toBeDefined();
  });
});

