# Quickstart: 商城核心能力后端

## 前置条件

- Node.js 20.x（确保开启 `corepack enable` 以使用 pnpm）
- pnpm 8.x（或 npm，但需保持 packageManager 字段一致）
- Docker（用于启动本地 PostgreSQL 与 Testcontainers）
- 已配置支付宝与微信支付沙箱证书/密钥，存放在安全的环境变量或密钥管理中

## 1. 安装依赖

```bash
pnpm install
```

## 2. 启动本地服务

```bash
# 1. 启动数据库（使用 docker compose 示例）
docker compose up -d postgres

# 2. 生成 Prisma 客户端并执行数据库迁移
pnpm prisma migrate deploy

# 3. 启动开发服务器（仅返回 JSON 接口）
pnpm start:dev
```

服务启动后访问 `http://localhost:3000/api/v1/*`，所有响应均为 JSON，适用于前后端分离架构。

### 浏览商品与购物车验证

```bash
# 查询商品列表
curl -H "Content-Type: application/json" \
  http://localhost:3000/api/v1/products

# 向购物车添加商品（示例中使用 demo-user 身份）
curl -X POST http://localhost:3000/api/v1/cart/items \
  -H "Content-Type: application/json" \
  -H "x-user-id: demo-user" \
  -d '{
    "productId": "<商品 UUID>",
    "skuCode": "SKU-001",
    "quantity": 1
  }'

# 查看购物车快照
curl -H "Content-Type: application/json" \
  -H "x-user-id: demo-user" \
  http://localhost:3000/api/v1/cart

# 提交订单
curl -X POST http://localhost:3000/api/v1/orders \
  -H "Content-Type: application/json" \
  -H "x-user-id: demo-user" \
  -d '{
    "shippingAddress": {
      "province": "上海",
      "city": "上海",
      "district": "浦东",
      "detail": "世纪大道 1 号",
      "contactName": "张三",
      "contactPhone": "13800000000"
    },
    "invoice": {
      "type": "personal",
      "title": "张三"
    },
    "deliveryOption": "express"
  }'

# 发起支付（示例支付宝渠道）
curl -X POST http://localhost:3000/api/v1/orders/{ORDER_ID}/payments \
  -H "Content-Type: application/json" \
  -H "x-user-id: demo-user" \
  -d '{
    "channel": "alipay",
    "returnUrl": "https://example.com/return"
  }'
```

## 3. 运行测试

```bash
# 领域与应用服务单元测试
pnpm test:unit

# 契约与集成测试（自动启动 Testcontainers PostgreSQL）
pnpm test:integration
```

## 4. 本地模拟支付回调

```bash
# 支付宝回调
curl -X POST http://localhost:3000/api/v1/payments/callback/alipay \
  -H "Content-Type: application/json" \
  -d '{
    "trade_status": "TRADE_SUCCESS",
    "trade_no": "202311030001",
    "out_trade_no": "ORDER123",
    "total_amount": "199.00",
    "sign": "mock-sign"
  }'

# 微信支付回调
curl -X POST http://localhost:3000/api/v1/payments/callback/wechat \
  -H "Content-Type: application/json" \
  -d '{
    "event_type": "TRANSACTION.SUCCESS",
    "id": "EVT123",
    "resource": { "ciphertext": "..." }
  }'
```

确保回调处理逻辑支持幂等，多次重复调用仍返回 `{"code":"SUCCESS","message":"OK"}`。

## 5. 监控指标校验

- 登录失败率、商品浏览到加购转化率、支付成功率需在运行时通过 Prometheus/OpenTelemetry 输出。
- 部署前验证告警阈值：支付失败率 >5%、库存不足率 >2% 应触发预警。

## 6. 配置说明

| 环境变量 | 说明 |
|----------|------|
| `DATABASE_URL` | PostgreSQL 连接串，需包含 Prisma 支持的参数 |
| `JWT_SECRET` | 登录令牌签名密钥 |
| `ALIPAY_APP_ID` | 支付宝应用 ID |
| `ALIPAY_PRIVATE_KEY` | 支付宝私钥（建议使用密钥管理服务） |
| `WECHAT_MCH_ID` | 微信商户号 |
| `WECHAT_API_KEY` | 微信 API 密钥 |
| `PAYMENT_CALLBACK_HOST` | 对外回调入口域名，用于生成渠道配置 |

所有敏感配置禁止写入代码仓库，应通过安全的环境管理机制提供。

