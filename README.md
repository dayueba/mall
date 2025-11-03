# 商城核心能力后端

## 快速开始

```bash
corepack enable
pnpm install
docker compose up -d postgres
pnpm prisma:migrate
pnpm start:dev
```

## 测试

```bash
pnpm test:unit
pnpm test:contract
pnpm test:integration
```

更多细节请参考 `specs/001-build-mall-platform/quickstart.md`。

