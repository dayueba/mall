---
description: 使用计划模板执行实施规划流程并生成设计工件
---

## 用户输入

```text
$ARGUMENTS
```

在继续之前，你**必须**考虑用户输入（如果不为空）。

## 大纲

1. **初始化**：从仓库根目录运行 `.specify/scripts/bash/setup-plan.sh --json`，解析 JSON 获取 `FEATURE_SPEC`、`IMPL_PLAN`、`SPECS_DIR`、`BRANCH`。对于包含单引号的参数（如 "I'm Groot"），使用转义写法 `'I'\''m Groot'`（或尽量使用双引号 "I'm Groot"）。

2. **加载上下文**：读取 `FEATURE_SPEC` 与 `.specify/memory/constitution.md`。加载已复制的 `IMPL_PLAN` 模板。

3. **执行规划流程**：遵循 `IMPL_PLAN` 模板结构完成：
   - 填写技术背景（未知项标记为 “NEEDS CLARIFICATION”）
   - 根据宪章填写 Constitution Check 段落
   - 评估门禁条件（若有未经说明的违规需报错）
   - 阶段 0：生成 `research.md`（解决全部 NEEDS CLARIFICATION）
   - 阶段 1：生成 `data-model.md`、`contracts/`、`quickstart.md`
   - 阶段 1：运行代理脚本更新代理上下文
   - 设计完成后重新评估 Constitution Check

4. **停止并报告**：命令在阶段 2 规划结束后终止。报告分支、`IMPL_PLAN` 路径以及生成的工件。

## 阶段

### 阶段 0：纲要与研究

1. **提取技术背景中的未知项**：
   - 每个 “NEEDS CLARIFICATION” → 研究任务
   - 每个依赖项 → 最佳实践任务
   - 每个集成点 → 模式研究任务

2. **生成并派发研究代理**：

   ```text
   针对技术背景中的每个未知项：
     Task: "Research {unknown} for {feature context}"
   针对每项技术选择：
     Task: "Find best practices for {tech} in {domain}"
   ```

3. **在 `research.md` 中整合发现**，格式包括：
   - Decision：选择结果
   - Rationale：选择理由
   - Alternatives considered：评估过的替代方案

**输出**：`research.md`，所有 NEEDS CLARIFICATION 均已解决。

### 阶段 1：设计与契约

**前提条件**：`research.md` 已完成。

1. **从功能规格中提取实体** → `data-model.md`：
   - 实体名称、字段、关系
   - 需求中的校验规则
   - 如适用，状态转换

2. **根据功能需求生成 API 契约**：
   - 每个用户动作为一个端点
   - 使用标准 REST/GraphQL 模式
   - 将 OpenAPI/GraphQL 模式输出到 `/contracts/`

3. **更新代理上下文**：
   - 运行 `.specify/scripts/bash/update-agent-context.sh cursor-agent`
   - 脚本会检测当前使用的 AI 代理
   - 更新对应代理的上下文文件
   - 仅添加本次计划中的新技术
   - 保留标记之间的人工补充内容

**输出**：`data-model.md`、`/contracts/*`、`quickstart.md`、代理专用文件。

## 关键规则

- 使用绝对路径
- 若门禁失败或澄清未解决需报错

