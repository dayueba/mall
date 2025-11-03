# Research Findings: 商城核心能力

**Date**: 2025-11-03  
**Branch**: 001-build-mall-platform

## 1. 应用框架与返回格式
- **Decision**: 采用 NestJS 作为主框架，所有对外接口仅返回 JSON。
- **Rationale**: NestJS 提供模块化结构、依赖注入与良好测试支持，可快速实现 DDD 分层；前后端分离场景下统一 JSON 输出满足 Web 与移动端消费需求。
- **Alternatives considered**: Express（需要大量手动结构化工作）；Fastify（性能优但生态与 NestJS 集成度较低）。

## 2. 数据访问与迁移
- **Decision**: 使用 Prisma 作为 ORM，并通过 Prisma Migrate 管理 PostgreSQL 迁移。
- **Rationale**: Prisma 支持类型安全、自动生成客户端，并内置迁移管理，有助于维持领域模型与数据库结构一致；可在 CI 中方便地执行前滚/回滚验证。
- **Alternatives considered**: TypeORM（装饰器模式对 DDD 限界上下文不够灵活）；Knex（需手写 SQL，缺少类型安全）。

## 3. 测试策略
- **Decision**: Jest 覆盖领域与应用服务单测，Supertest 执行契约测试，Testcontainers 启动临时 PostgreSQL 进行集成测试。
- **Rationale**: Jest 与 TypeScript 集成良好，Supertest 支持对 NestJS HTTP 接口的端到端校验；Testcontainers 符合宪章对真实数据库测试的要求。
- **Alternatives considered**: Vitest（更轻量但对 NestJS 支持成熟度较低）；Mock 数据库（违背宪章分层测试原则）。

## 4. 支付渠道接入
- **Decision**: 对接支付宝统一下单接口与微信支付 JSAPI/APP，封装在支付渠道编排服务中。
- **Rationale**: 以上渠道覆盖国内主流支付需求；通过应用服务封装可保持订单上下文与支付上下文的边界清晰。
- **Alternatives considered**: 第三方聚合支付（引入额外依赖与费用）；单渠道先行（无法满足业务要求）。

## 5. 可观测性与运营指标
- **Decision**: 建立登录失败率、商品浏览到加购转化率、支付成功率、支付回调延迟等指标，并统一输出结构化日志。
- **Rationale**: 符合宪章对可观测性的要求，确保关键转化链路可监控；指标可直接映射到业务 OKR。
- **Alternatives considered**: 仅保留基础日志（难以及时发现支付或库存异常）；引入第三方 APM（初期成本较高，后续可择机评估）。

