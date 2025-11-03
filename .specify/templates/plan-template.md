# Implementation Plan: [FEATURE]

**Branch**: `[###-feature-name]` | **Date**: [DATE] | **Spec**: [link]
**Input**: Feature specification from `/specs/[###-feature-name]/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

[Extract from feature spec: primary requirement + technical approach from research]

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: Node.js 20.x（TypeScript 严格模式，如需例外需说明原因）  
**Primary Dependencies**: [列出核心框架与库，例如 NestJS、Express、Prisma，并说明用途]  
**Storage**: PostgreSQL 15+（所有变更通过迁移脚本交付）  
**Testing**: [列出测试框架，例如 Jest、Vitest、Supertest；注明单元/契约/集成策略]  
**Target Platform**: Linux 容器化部署（开发可使用本地 Docker）
**Project Type**: Node.js 后端（DDD 多领域模块）  
**Performance Goals**: [如无特殊要求默认保持 <200ms p95、99.9% 成功率，明确实际目标]  
**Constraints**: [列出合规、安全、幂等等非功能约束，不能留空]  
**Scale/Scope**: [估算请求量、核心实体规模，必要时标注 TBD 并在研究中补全]

## 宪章检查

*强制门禁：在 Phase 0 研究前完成，Phase 1 设计后复核。任一项失败即停止推进。*

- [ ] 领域边界：明确本功能影响的限界上下文、领域模块及防腐层策略。
- [ ] 应用服务：标注新增/变更的应用服务、输入输出 DTO 及契约文件位置。
- [ ] 分层测试：列出单元、契约、集成测试计划，确保可在 CI 中运行 PostgreSQL。
- [ ] 数据迁移：提供迁移脚本编号、事务与回滚策略，说明验证方式。
- [ ] 可观测性：定义新增指标、日志字段与告警阈值，并更新运行手册路径。

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)
<!--
  ACTION REQUIRED: Replace the placeholder tree below with the concrete layout
  for this feature. Delete unused options and expand the chosen structure with
  real paths (e.g., apps/admin, packages/something). The delivered plan must
  not include Option labels.
-->

```text
# [REMOVE IF UNUSED] Option 1: Single project (DEFAULT)
src/
├── models/
├── services/
├── cli/
└── lib/

tests/
├── contract/
├── integration/
└── unit/

# [REMOVE IF UNUSED] Option 2: Web application (when "frontend" + "backend" detected)
backend/
├── src/
│   ├── models/
│   ├── services/
│   └── api/
└── tests/

frontend/
├── src/
│   ├── components/
│   ├── pages/
│   └── services/
└── tests/

# [REMOVE IF UNUSED] Option 3: Mobile + API (when "iOS/Android" detected)
api/
└── [same as backend above]

ios/ or android/
└── [platform-specific structure: feature modules, UI flows, platform tests]
```

**Structure Decision**: [Document the selected structure and reference the real
directories captured above]

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |
