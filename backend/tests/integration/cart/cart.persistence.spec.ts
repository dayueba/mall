import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { GenericContainer, StartedTestContainer } from 'testcontainers';
import { CartAggregate } from '@domains/cart/cart.aggregate';
import { CartPrismaRepository } from '@domains/cart/cart.repository';
import { PrismaService } from '@infrastructure/prisma/prisma.service';

describe('Cart Prisma 持久化', () => {
  let container: StartedTestContainer;
  let prisma: PrismaService;
  let repository: CartPrismaRepository;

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

    repository = new CartPrismaRepository(prisma);
  }, 60000);

  afterAll(async () => {
    await prisma?.$disconnect();
    await container?.stop();
  });

  it('应能够保存并重新加载购物车聚合', async () => {
    const cart = CartAggregate.createEmpty('user-1');
    cart.addItem({
      productId: 'prod-1',
      skuCode: 'SKU-001',
      quantity: 2,
      priceSnapshotCents: 1500
    });

    await repository.save(cart);

    const reloaded = await repository.findByUserId('user-1');
    expect(reloaded).not.toBeNull();
    const snapshot = reloaded!.getSnapshot();
    expect(snapshot.items).toHaveLength(1);
    expect(snapshot.subtotalCents).toBe(3000);
  });
});

