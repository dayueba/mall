# 支付运行手册

## 1. 服务概览

- 服务名称：mall-backend
- 关键模块：订单上下文、支付编排服务、支付渠道 HTTP 客户端（支付宝/微信）
- 依赖：PostgreSQL（支付交易与订单存储）、支付渠道沙箱/生产接口、Prometheus 指标采集

## 2. 常见操作

### 2.1 触发支付补单

```bash
curl -X POST https://api.mall.example.com/api/v1/orders/{orderId}/payments \
  -H "x-user-id: {userId}" \
  -H "Content-Type: application/json" \
  -d '{"channel":"alipay"}'
```

### 2.2 手动确认支付成功

1. 在渠道控制台确认交易成功。
2. 调用内部 API：`POST /internal/payments/{paymentId}/confirm`（后续迭代提供）。
3. 核对订单状态是否更新为 `paid`。

## 3. 常见告警与处置

| 告警 | 排查步骤 | 处置 |
|------|----------|------|
| `payment_success_rate_low` | 检查支付渠道 HTTP 客户端日志；确认渠道接口状态 | 如渠道异常，切换备用渠道或通知渠道运营；如应用异常，回滚最近变更 |
| `payment_callback_delay_high` | 查看回调处理队列堆积；检查网络连通 | 临时扩容回调处理副本，确认渠道回调频次 |

## 4. 回滚与恢复

- 回滚支付配置：使用版本化的环境变量模板 `.env.example`，在 CI/CD 中回滚至上一版本。
- 恢复支付交易：使用 `payment_transaction` 表，将状态为 `initiated` 且超过 30 分钟的记录批量标记为 `failed` 并释放库存。

## 5. 联系方式

- 支付负责人：payment-team@mall.example.com
- 渠道支持：支付宝开放平台、微信商户平台工单

