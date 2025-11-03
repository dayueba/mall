# 可观测性指标说明

## 1. 指标列表

| 指标名称 | 维度 | 说明 | 告警阈值 |
|----------|------|------|----------|
| `payment_success_total` | `channel` | 支付成功次数累积 | 连续 5 分钟增长为 0 时预警 |
| `payment_duration_ms` | `channel`, `status` | 支付回调处理耗时 | p95 > 5s 告警 |
| `order_checkout_total` | `status` | 结算执行次数 | 失败率 > 5% 告警 |
| `inventory_reserve_fail_total` | `sku` | 库存锁定失败次数 | 任一 SKU 连续 3 次失败告警 |

## 2. 日志字段规范

- 所有日志使用结构化 JSON：`domain`, `action`, `status`, `orderId`, `paymentId`。
- 错误日志必须包含 `errorCode`, `message`, `stack`。

## 3. 仪表盘建议

1. **支付漏斗**：订单创建 -> 支付发起 -> 支付成功转化率。
2. **回调延迟**：支付宝/微信回调耗时直方图。
3. **库存锁定监控**：按 SKU 展示锁定失败 Top5。

## 4. 告警策略

- 使用 Prometheus Alertmanager + 飞书告警群。
- 告警分级：P1（支付停止）、P2（成功率下降）、P3（单用户失败）。
- 告警收敛：相同告警 15 分钟内只推送一次，附带相关日志链接。

