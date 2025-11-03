---
description: 在任务生成完成后，对 spec.md、plan.md、tasks.md 进行非破坏性的跨工件一致性与质量分析。
---

## 用户输入

```text
$ARGUMENTS
```

在继续之前，你**必须**考虑用户输入（如果不为空）。

## 目标

在实施前识别三份核心工件（`spec.md`、`plan.md`、`tasks.md`）中的不一致、重复、模糊与定义不足条目。本命令只能在 `/speckit.tasks` 成功生成完整的 `tasks.md` 之后运行。

## 操作约束

**严格只读**：**不要**修改任何文件。输出结构化分析报告。可提供可选的修复计划（仅在用户明确批准后，才会手动调用后续编辑命令）。

**宪章权威性**：项目宪章（`.specify/memory/constitution.md`）在本次分析范围内不可协商。与宪章冲突的条目视为**严重问题（CRITICAL）**，必须调整规格、计划或任务；不得弱化、误读或忽视原则。如需修改原则，应在 `/speckit.analyze` 之外以专门的宪章更新流程处理。

## 执行步骤

### 1. 初始化分析上下文

从仓库根目录运行 `.specify/scripts/bash/check-prerequisites.sh --json --require-tasks --include-tasks` 一次，解析 JSON，获取 `FEATURE_DIR` 与 `AVAILABLE_DOCS`。推导绝对路径：

- SPEC = FEATURE_DIR/spec.md
- PLAN = FEATURE_DIR/plan.md
- TASKS = FEATURE_DIR/tasks.md

若任一所需文件缺失，需报错并指示用户先运行缺失的前置命令。
处理含单引号参数（如 "I'm Groot"）时，使用转义写法 `'I'\''m Groot'`（若可行，优先使用双引号 "I'm Groot"）。

### 2. 渐进式加载工件

仅加载每个工件所需的最小上下文：

**来自 spec.md：**

- 概览 / 背景
- 功能需求
- 非功能需求
- 用户故事
- 边界情况（若存在）

**来自 plan.md：**

- 架构 / 技术栈选择
- 数据模型引用
- 阶段划分
- 技术约束

**来自 tasks.md：**

- 任务 ID
- 描述
- 阶段分组
- 并行标记 [P]
- 引用的文件路径

**来自宪章：**

- 加载 `.specify/memory/constitution.md` 以进行原则校验

### 3. 构建语义模型

创建内部表示（不要在输出中包含原始工件）：

- **需求清单**：收集每条功能 + 非功能需求，使用稳定键（根据祈使句生成 slug，例如“User can upload file” → `user-can-upload-file`）。
- **用户故事 / 行为清单**：分离的用户动作及其验收标准。
- **任务覆盖映射**：将每个任务映射到一个或多个需求或故事（通过关键词或显式引用模式，如 ID 或关键短语进行推断）。
- **宪章规则集**：提取原则名称与 MUST/SHOULD 规范性陈述。

### 4. 检测流程（令牌高效分析）

聚焦高信号发现。最多记录 50 条发现，超出部分汇总为溢出摘要。

#### A. 重复检测

- 识别近似重复的需求
- 标记较差的表述以便合并

#### B. 模糊检测

- 标记缺乏量化标准的模糊形容词（fast、scalable、secure、intuitive、robust 等）
- 标记未解决的占位符（TODO、TKTK、???、`<placeholder>` 等）

#### C. 定义不足

- 动词存在但缺少对象或可衡量结果的需求
- 缺少与验收标准对齐的用户故事
- 引用规格/计划未定义文件或组件的任务

#### D. 宪章对齐

- 与宪章 MUST 原则相冲突的任何需求或计划项
- 缺失宪章要求的必备章节或质量关卡

#### E. 覆盖缺口

- 没有任何任务关联的需求
- 未映射到需求/故事的任务
- 未在任务中体现的非功能需求（如性能、安全）

#### F. 不一致

- 术语漂移（同一概念在不同文件中名称不一致）
- 计划提到但规格中缺失的数据实体（反之亦然）
- 任务顺序矛盾（如集成任务早于基础搭建且无依赖说明）
- 相互冲突的需求（如一处要求 Next.js，另一处指定 Vue）

### 5. 严重性评估

使用如下启发式确定优先级：

- **CRITICAL**：违反宪章 MUST、缺失核心规格工件、或导致基础功能阻塞的零覆盖需求
- **HIGH**：重复或冲突需求、模糊的安全/性能属性、不可测试的验收标准
- **MEDIUM**：术语漂移、非功能需求缺乏任务覆盖、定义不足的边界情况
- **LOW**：风格/措辞改进、对执行顺序影响较小的冗余

### 6. 生成精简分析报告

输出 Markdown 报告（不写文件），结构如下：

## Specification Analysis Report

| ID | Category | Severity | Location(s) | Summary | Recommendation |
|----|----------|----------|-------------|---------|----------------|
| A1 | Duplication | HIGH | spec.md:L120-134 | 两条类似需求... | 合并措辞，保留更清晰版本 |

（每条发现一行；生成带分类前缀的稳定 ID。）

**Coverage Summary Table:**

| Requirement Key | Has Task? | Task IDs | Notes |
|-----------------|-----------|----------|-------|

**Constitution Alignment Issues：**（如有）

**Unmapped Tasks：**（如有）

**Metrics：**

- Total Requirements
- Total Tasks
- Coverage %（具备 ≥1 任务的需求）
- Ambiguity Count
- Duplication Count
- Critical Issues Count

### 7. 提供后续动作

在报告末尾输出精炼的 Next Actions 区块：

- 若存在 CRITICAL 问题：建议在 `/speckit.implement` 前解决。
- 若仅有 LOW/MEDIUM：可继续推进，但提供改进建议。
- 给出明确命令建议，如 “运行 /speckit.specify 以细化需求”、“运行 /speckit.plan 调整架构”、“手动编辑 tasks.md 为 'performance-metrics' 添加覆盖”。

### 8. 提供修复建议

询问用户：“需要我为排名前 N 的问题提出具体修复建议吗？”（不要自动应用）。

## 操作原则

### 上下文效率

- **最小但高信号的令牌**：聚焦可执行发现，而非全部细节。
- **渐进披露**：按需加载工件；不要一次性载入全部内容。
- **令牌高效输出**：发现表限制 50 行；多余条目汇总。
- **可重复性**：在无变更时重新运行应产生一致的 ID 与计数。

### 分析准则

- **切勿修改文件**（纯分析）
- **切勿臆造缺失章节**（若缺失就如实报告）
- **优先处理宪章冲突**（这些永远是 CRITICAL）
- **多用实例而非泛泛而谈**（引用具体案例，而不是泛泛规则）
- **发现为零时亦需妥善报告**（输出成功报告并附覆盖统计）

## 上下文

$ARGUMENTS

