import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { GenericContainer, StartedTestContainer } from 'testcontainers';
import { PrismaService } from '@infrastructure/prisma/prisma.service';
import { InventoryReservationService } from '@domains/catalog/inventory.service';

describe('库存锁定集成测试', () => {
  let container: StartedTestContainer;
  let prisma: PrismaService;
  let service: InventoryReservationService;

  beforeAll(async () => {
    container = await new GenericContainer('postgres:15-alpine')
      .withEnv('POSTGRES_DB', 'mall')
      .withEnv('POSTGRES_USER', 'mall')
      .withEnv('POSTGRES_PASSWORD', 'mall')
      .withExposedPorts(5432)
      .start();

    const mappedPort = container.getMappedPort(5432);
    process.env.DATABASE_URL = `postgresql://mall:mall@${container.getHost()}:${mappedPort}/mall?schema=public`;
    prisma = new PrismaService();
    await prisma.$connect();

    const baseMigration = readFileSync(
      join(__dirname, '../../../prisma/migrations/20231103_init/migration.sql'),
      'utf-8'
    );
    const orderMigration = readFileSync(
      join(__dirname, '../../../prisma/migrations/20231103_add_orders/migration.sql'),
      'utf-8'
    );
    const paymentMigration = readFileSync(
      join(__dirname, '../../../prisma/migrations/20231103_add_payments/migration.sql'),
      'utf-8'
    );
    await prisma.$executeRawUnsafe(baseMigration);
    await prisma.$executeRawUnsafe(orderMigration);
    await prisma.$executeRawUnsafe(paymentMigration);

    await prisma.product.create({
      data: {
        productId: 'prod-test',
        name: '测试商品',
        categoryId: 'cat-1',
        priceCents: 1000,
        status: 'active'
      }
    });

    await prisma.inventory.create({
      data: {
        inventoryId: 'inv-test',
        productId: 'prod-test',
        skuCode: 'SKU-LOCK',
        availableQty: 10,
        reservedQty: 0,
        warehouseId: 'wh-1'
      }
    });

    service = new InventoryReservationService(prisma);
  }, 60000);

  afterAll(async () => {
    await prisma?.$disconnect();
    await container?.stop();
  });

  it('应锁定库存并生成预留记录', async () => {
    await service.reserve('order-1', [
      {
        inventoryId: 'inv-test',
        skuCode: 'SKU-LOCK',
        quantity: 3
      }
    ]);

    const inventory = await prisma.inventory.findUnique({ where: { inventoryId: 'inv-test' } });
    expect(inventory?.reservedQty).toBe(3);

    const reservations = await prisma.inventoryReservation.findMany({ where: { orderId: 'order-1' } });
    expect(reservations).toHaveLength(1);
    expect(reservations[0].quantity).toBe(3);
  });
});

