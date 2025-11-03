# Implementation Plan: 商城核心能力

**Branch**: 001-build-mall-platform | **Date**: 2025-11-03 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-build-mall-platform/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

提供面向前后端分离架构的商城后端能力，所有服务以 JSON API 形式输出，覆盖登录、商品浏览、购物车、订单结算与本地支付。采用 DDD 分层和限界上下文设计，确保 PostgreSQL 数据一致性、支付渠道集成以及可观测性指标落地。

## Technical Context

**Language/Version**: Node.js 20.x（TypeScript 严格模式）  
**Primary Dependencies**: NestJS（结构化应用与依赖注入）、Prisma（PostgreSQL ORM 与迁移）、class-validator（DTO 校验）、Axios（第三方支付调用 HTTP 客户端）  
**Storage**: PostgreSQL 15+（所有变更通过 Prisma Migrate 脚本交付）  
**Testing**: Jest（单元与领域测试）、Supertest（接口契约测试）、Testcontainers（集成测试使用临时 PostgreSQL）  
**Target Platform**: Linux 容器化部署（Docker 镜像，Kubernetes 部署）  
**Project Type**: Node.js 后端（DDD 多领域模块）  
**Performance Goals**: p95 接口响应时间 <200ms；订单支付成功通知 3 分钟内完成；支付回调处理吞吐 ≥ 50 req/s  
**Constraints**: 必须遵循宪章的领域边界与分层测试；保障支付渠道合规（支付宝、微信）；所有接口返回 JSON；日志与指标需满足可观测性要求；所有敏感配置通过环境变量与密钥管理服务注入  
**Scale/Scope**: 日活 50k 用户；同时在线会话 5k；日订单量 10k；SKU 规模 5 万

## 宪章检查

*强制门禁：在 Phase 0 研究前完成，Phase 1 设计后复核。任一项失败即停止推进。*

- [x] 领域边界：明确身份认证、商品目录、购物车、订单、支付上下文及防腐层策略，使用应用服务和领域事件隔离。
- [x] 应用服务：列出登录、浏览、购物车、结算、支付渠道编排服务，DTO 与契约将同步到 `contracts/commerce/`。
- [x] 分层测试：规划领域单测、服务契约测、支付集成测，CI 使用 Testcontainers PostgreSQL。
- [x] 数据迁移：使用 Prisma Migrate 生成版本化脚本，包含回滚与验证步骤。
- [x] 可观测性：定义登录失败率、加购转化率、支付成功率、回调延迟等指标并配置告警。

**Phase 1 复核结论**：研究、数据模型、契约与 Quickstart 均已完成，上述门禁持续满足，无需复杂度豁免。

## Project Structure

### Documentation (this feature)

```text
specs/001-build-mall-platform/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
backend/
└── src/
    ├── domains/
    │   ├── auth/
    │   ├── catalog/
    │   ├── cart/
    │   ├── order/
    │   └── payment/
    ├── application/
    │   ├── services/
    │   └── dto/
    ├── infrastructure/
    │   ├── prisma/
    │   ├── http-clients/
    │   └── event-bus/
    └── interfaces/
        └── http/
backend/tests/
├── unit/
├── contract/
└── integration/
```

**Structure Decision**: 单体 Node.js 后端工程，按 DDD 限界上下文拆分 `domains/*` 聚合，并通过 `application/services` 暴露用例，`interfaces/http` 提供 JSON API；测试按单元、契约、集成分目录。

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| 无 | N/A | 宪章门禁均满足，无需额外复杂度豁免 |
