# Data Model: 商城核心能力

**Date**: 2025-11-03  
**Branch**: 001-build-mall-platform

## 限界上下文概览

- **身份认证 (Auth)**: 管理用户凭证与会话。
- **商品目录 (Catalog)**: 维护商品信息、规格与库存余量。
- **购物车 (Cart)**: 管理用户的临时选购清单。
- **订单 (Order)**: 负责订单生命周期与库存锁定。
- **支付 (Payment)**: 处理支付交易、渠道下单与回调。

跨上下文通过应用服务 DTO 与领域事件交互，禁止直接访问他域实体。

## 实体定义

### 用户 (Auth)
- **主键**: `user_id (UUID)`
- **字段**: `phone_number`、`password_hash`、`status (active/suspended)`、`membership_tier`、`last_login_at`
- **约束**: 手机号唯一；密码需使用强散列并加盐；状态只能通过身份服务变更。
- **关系**: 一对多关联订单、购物车。

### 商品 (Catalog)
- **主键**: `product_id (UUID)`
- **字段**: `name`、`category_id`、`description`、`price_cents`、`specifications (JSONB)`、`media (JSONB)`、`status (active/inactive)`
- **关系**: 与库存记录一对多；与购物车项、订单项通过只读快照关联。
- **约束**: 价格必须为正值；状态切换需记录审计。

### 库存记录 (Catalog)
- **主键**: `inventory_id (UUID)`
- **字段**: `product_id`、`sku_code`、`available_qty`、`reserved_qty`、`warehouse_id`
- **约束**: `available_qty + reserved_qty = total_qty`; 更新必须在事务中进行。
- **关系**: 与商品一对一/多，向订单上下文发布库存锁定事件。

### 购物车聚合 (Cart)
- **主键**: `cart_id (UUID)`（与 `user_id` 一对一）
- **值对象**: `CartItem`（包含 `product_id`、`sku_code`、`quantity`、`price_snapshot`、`added_at`）
- **约束**: 同一 SKU 仅能有一条项；数量上限 99；跨设备同步需根据 `updated_at` 判冲突。
- **关系**: 购物车项引用商品快照数据，但仅存储摘要以避免跨域耦合。

### 订单 (Order)
- **主键**: `order_id (UUID)`、`order_number (string)`
- **字段**: `user_id`、`total_amount_cents`、`items (JSONB)`、`shipping_address (JSONB)`、`invoice_info (JSONB)`、`status (pending_payment/paid/cancelled/refunded)`、`placed_at`、`paid_at`
- **约束**: `items` 包含商品快照、数量与单价；状态流转受限于状态机（如下）。
- **关系**: 与库存锁定记录关联；与支付交易一对多。

### 支付交易 (Payment)
- **主键**: `payment_id (UUID)`
- **字段**: `order_id`、`channel (alipay/wechat)`、`amount_cents`、`provider_trade_no`、`status (initiated/success/failed/timeout)`、`callback_payload (JSONB)`、`expires_at`
- **约束**: `status` 只能由支付编排服务更新；失败状态必须记录原因；回调需具备幂等键。
- **关系**: 与订单一对多；通过领域事件驱动订单状态改变。

## 验证规则与业务约束

- 登录：手机号须符合大陆格式；密码长度 ≥ 8 且包含多类字符。
- 购物车：添加商品需检查 Catalog 服务返回的可售状态与库存快照；数量更新必须验证库存余量。
- 订单：提交结算时校验购物车快照与当前价格差异，如有波动需向用户确认；锁定库存操作要在同一事务内完成。
- 支付：支付请求需生成唯一幂等键（`order_id + channel + timestamp`）；回调需验证签名并根据渠道不同走差异化验签逻辑。
- 可观测性：每个上下文记录结构化日志（如 `domain=order action=create status=success order_id=...`）。

## 状态机与事件

### 订单状态流转
1. `pending_payment`（创建订单后，库存锁定成功）
2. `paid`（支付成功事件触发，写入 `paid_at`）
3. `cancelled`（库存不足或支付失败，释放库存）
4. `refunded`（后续售后特性处理，此版仅预留状态）

### 跨上下文事件
- **Cart → Order**: `CartCheckedOut`（包含购物车快照与用户信息）
- **Order → Catalog**: `InventoryReserved` / `InventoryReleased`
- **Payment → Order**: `PaymentSucceeded`、`PaymentFailed`
- **Order → Payment**: `PaymentRequired`（携带订单号、金额、可用渠道）

事件负载必须使用 DTO，禁止直接暴露领域实体。

