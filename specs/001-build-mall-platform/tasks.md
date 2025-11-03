# Tasks: 商城核心能力

**Input**: Design documents from `/specs/001-build-mall-platform/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: 根据规范要求，各阶段需包含核心单元、契约与集成测试，确保分层测试策略落地。
**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.
**Domain Note**: 每个任务必须标注所属领域模块（例如 `domains/order`），跨领域任务需提前声明协作方式。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (不同文件、无依赖)
- **[Story]**: 标注所属用户故事（如 US1、US2、US3）
- 描述中必须包含精确文件路径
- 任务需要标注相关迁移脚本 ID、契约文件或监控配置路径

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: 项目初始化与基础结构

- [X] T001 创建基础目录结构（含 `backend/src/domains/*`、`application/`、`interfaces/http`）于 `backend/`
- [X] T002 初始化 `backend/package.json`，安装 NestJS、TypeScript、pnpm 配置及脚本
- [X] T003 [P] 配置 TypeScript 严格模式与路径别名于 `backend/tsconfig.json`
- [X] T004 [P] 配置 ESLint、Prettier、Husky 钩子于 `backend/.eslintrc.js`、`backend/.husky/`
- [X] T005 建立基础 Docker Compose（PostgreSQL 15）于 `docker-compose.yml`
- [X] T006 定义环境变量示例与密钥占位于 `backend/.env.example`
- [X] T007 生成初始 OpenAPI 同步脚本于 `backend/scripts/sync-openapi.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: 所有用户故事前置的核心基础能力

- [X] T008 定义 Prisma 模式和基础实体于 `backend/prisma/schema.prisma`
- [X] T009 生成初始迁移 `20231103_init` 并验证前滚/回滚于 `backend/prisma/migrations/`
- [X] T010 实现 PrismaModule 与数据库连接池配置于 `backend/src/infrastructure/prisma/prisma.module.ts`
- [X] T011 构建全局异常过滤器与验证管道于 `backend/src/interfaces/http/app.module.ts`
- [X] T012 配置结构化日志与指标导出于 `backend/src/infrastructure/observability/`
- [X] T013 设置 HTTP 引导文件仅返回 JSON 于 `backend/src/interfaces/http/main.ts`
- [X] T014 建立支付渠道 HTTP 客户端骨架于 `backend/src/infrastructure/http-clients/payment/`
- [X] T015 准备领域事件总线接口于 `backend/src/infrastructure/event-bus/event-bus.ts`

---

## Phase 3: User Story 1 - 登录用户浏览商品与维护购物车 (Priority: P1) 🎯 MVP

**Goal**: 支持登录用户浏览商品、查看详情并管理购物车，所有接口返回 JSON。
**Independent Test**: 通过领域单元测试验证购物车聚合规则、契约测试验证浏览与加购接口、集成测试使用 Testcontainers PostgreSQL 校验持久化。

### Tests for User Story 1 ⚠️

- [X] T016 [P] [US1] 编写购物车聚合单元测试于 `backend/tests/unit/cart/cart.aggregate.spec.ts`
- [X] T017 [P] [US1] 编写商品浏览契约测试于 `backend/tests/contract/catalog/catalog.contract.spec.ts`
- [X] T018 [US1] 编写购物车持久化集成测试于 `backend/tests/integration/cart/cart.persistence.spec.ts`

### Implementation for User Story 1

- [X] T019 [P] [US1] 定义商品实体与仓储接口于 `backend/src/domains/catalog/product.entity.ts`
- [X] T020 [P] [US1] 定义购物车聚合与值对象于 `backend/src/domains/cart/cart.aggregate.ts`
- [X] T021 [US1] 实现 Catalog Prisma 仓储于 `backend/src/domains/catalog/catalog.repository.ts`
- [X] T022 [US1] 实现 Cart Prisma 仓储于 `backend/src/domains/cart/cart.repository.ts`
- [X] T023 [US1] 实现商品浏览应用服务于 `backend/src/application/services/browse-catalog.service.ts`
- [X] T024 [P] [US1] 定义购物车 DTO 与校验器于 `backend/src/application/dto/cart/`
- [X] T025 [US1] 实现 Catalog 控制器 GET `/api/v1/products` 于 `backend/src/interfaces/http/controllers/catalog.controller.ts`
- [X] T026 [P] [US1] 实现 Cart 控制器（增删改查）于 `backend/src/interfaces/http/controllers/cart.controller.ts`
- [X] T027 [US1] 同步 OpenAPI 商品/购物车部分于 `specs/001-build-mall-platform/contracts/openapi.yaml`
- [X] T028 [US1] 更新 quickstart 添加浏览/购物车验证步骤于 `specs/001-build-mall-platform/quickstart.md`

**Checkpoint**: 完成后，用户可登录、浏览商品并维护购物车，所有测试通过。

---

## Phase 4: User Story 2 - 购物车结算并生成订单 (Priority: P2)

**Goal**: 用户可确认收货/发票信息并生成待支付订单，同时锁定库存。
**Independent Test**: 用例级单测验证结算逻辑，契约测试覆盖提交订单接口，集成测试验证库存锁定与回滚。

### Tests for User Story 2 ⚠️

- [X] T029 [US2] 编写结算服务单元测试于 `backend/tests/unit/order/checkout.service.spec.ts`
- [X] T030 [P] [US2] 编写订单创建契约测试于 `backend/tests/contract/order/checkout.contract.spec.ts`
- [X] T031 [US2] 编写库存锁定集成测试于 `backend/tests/integration/order/order_inventory.spec.ts`

### Implementation for User Story 2

- [X] T032 [US2] 定义订单聚合与状态机于 `backend/src/domains/order/order.aggregate.ts`
- [X] T033 [P] [US2] 扩展库存服务支持锁定/释放于 `backend/src/domains/catalog/inventory.service.ts`
- [X] T034 [US2] 实现订单仓储与事务管理于 `backend/src/domains/order/order.repository.ts`
- [X] T035 [US2] 实现结算应用服务于 `backend/src/application/services/checkout.service.ts`
- [X] T036 [P] [US2] 定义结算 DTO 与验证于 `backend/src/application/dto/order/checkout.dto.ts`
- [X] T037 [US2] 实现订单控制器 POST `/api/v1/orders` 于 `backend/src/interfaces/http/controllers/orders.controller.ts`
- [X] T038 [US2] 增补订单迁移 `20231103_add_orders` 于 `backend/prisma/migrations/`
- [X] T039 [US2] 更新 OpenAPI 订单节点于 `specs/001-build-mall-platform/contracts/openapi.yaml`
- [X] T040 [US2] 更新 quickstart 增加订单提交流程于 `specs/001-build-mall-platform/quickstart.md`

**Checkpoint**: 完成后，可独立提交订单并验证库存锁定，无需支付能力。

---

## Phase 5: User Story 3 - 选择本地支付渠道完成支付 (Priority: P3)

**Goal**: 用户可选择支付宝或微信支付，系统处理下单、回调并更新订单状态。
**Independent Test**: 支付编排单测模拟渠道回复，契约测试验证支付下单接口，集成测试覆盖回调幂等与订单状态流转。

### Tests for User Story 3 ⚠️

- [X] T041 [US3] 编写支付编排服务单元测试于 `backend/tests/unit/payment/payment-orchestrator.spec.ts`
- [X] T042 [P] [US3] 编写支付下单契约测试于 `backend/tests/contract/payment/payment-init.contract.spec.ts`
- [X] T043 [US3] 编写回调处理集成测试于 `backend/tests/integration/payment/payment-callback.spec.ts`

### Implementation for User Story 3

- [X] T044 [US3] 定义支付交易实体与仓储于 `backend/src/domains/payment/payment-transaction.entity.ts`
- [X] T045 [P] [US3] 实现支付渠道客户端（支付宝、微信）于 `backend/src/infrastructure/http-clients/payment/`
- [X] T046 [US3] 实现支付编排应用服务于 `backend/src/application/services/payment-orchestrator.service.ts`
- [X] T047 [P] [US3] 定义支付 DTO、幂等键与校验于 `backend/src/application/dto/payment/payment.dto.ts`
- [X] T048 [US3] 实现支付控制器 POST `/api/v1/orders/{orderId}/payments` 于 `backend/src/interfaces/http/controllers/payment.controller.ts`
- [X] T049 [US3] 实现回调控制器处理支付宝/微信通知于 `backend/src/interfaces/http/controllers/payment-webhook.controller.ts`
- [X] T050 [US3] 新增支付迁移 `20231103_add_payments` 于 `backend/prisma/migrations/`
- [X] T051 [US3] 更新 OpenAPI 支付节点与回调响应于 `specs/001-build-mall-platform/contracts/openapi.yaml`
- [X] T052 [US3] 配置支付密钥加载与告警于 `backend/src/infrastructure/config/payment.config.ts`
- [X] T053 [US3] 更新 quickstart 增加支付与回调演练于 `specs/001-build-mall-platform/quickstart.md`

**Checkpoint**: 完成后，订单支付闭环打通并具备回调幂等与错误处理。

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: 跨领域的完善与运营准备

- [X] T054 编写运行手册与支付故障排查于 `backend/docs/runbook/payment-runbook.md`
- [X] T055 [P] 完成可观测性仪表盘说明于 `backend/docs/observability/metrics.md`
- [X] T056 [P] 进行安全审计与配置检查于 `backend/docs/security/checklist.md`
- [X] T057 执行端到端冒烟测试脚本于 `backend/tests/integration/smoke/smoke.e2e.spec.ts`
- [X] T058 更新 README/Quickstart 汇总部署步骤于 `README.md`
- [X] T059 回顾并清理临时脚本/提升代码质量于 `backend/`

---

## Dependencies & Execution Order

- **Phase 1 → Phase 2**: 完成项目初始化后才能配置数据库与全局架构。
- **Phase 2 → User Stories**: 所有用户故事依赖数据库、事件总线、日志等基础能力。
- **User Story 顺序**: US1 → US2 → US3。US2 依赖购物车输出的订单草稿；US3 依赖订单生成。
- **Polish**: 在所有目标故事完成并验证后执行。

### User Story Dependencies

- **US1**: 无前置依赖，但依赖 Phase 1-2 完成。
- **US2**: 依赖 US1 提供购物车快照与商品信息。
- **US3**: 依赖 US2 可生成订单并更新状态。

### Parallel Opportunities

- Setup 阶段：T003 与 T004 可并行；Docker 配置（T005）可与环境变量（T006）并行。
- US1：实体定义（T019、T020）与 DTO（T024）可并行；控制器 T025、T026 在服务完成后并行。
- US2：库存服务扩展（T033）与 DTO（T036）可并行；测试 T029-T031 可在实现后并行运行。
- US3：支付客户端（T045）与 DTO（T047）可并行；合同测试 T042 与回调集成 T043 可同步准备。

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. 完成 Phase 1-2 基础设施。
2. 交付 US1，验证登录、商品浏览与购物车全链路。
3. 通过单元、契约、集成测试并部署 MVP。

### Incremental Delivery

1. 在 MVP 基础上交付 US2，开启订单结算与库存锁定。
2. 交付 US3 打通支付闭环。
3. 每阶段结束执行回归测试与监控验证。

### Parallel Team Strategy

1. Phase 1-2 由全体完成。
2. US1：一名开发负责领域与应用层，另一名负责接口与测试。
3. US2：一名负责订单领域，另一名处理库存扩展与契约。
4. US3：支付通道与编排、回调处理可由两名开发并行推进。

---

## Notes

- [P] 任务 = 不同文件、无直接依赖，可并行执行。
- 任务完成需附带对应测试与文档更新，特别是 OpenAPI 与 Quickstart。
- 发布前确认 metrics、日志、告警均已验证，并更新 runbook。

