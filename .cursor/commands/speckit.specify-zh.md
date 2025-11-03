---
description: 根据自然语言功能描述创建或更新功能规格
---

## 用户输入

```text
$ARGUMENTS
```

在继续之前，你**必须**考虑用户输入（如果不为空）。

## 大纲

用户在触发命令 `/speckit.specify` 后输入的文本**即为**功能描述。即使下面字面上出现 `$ARGUMENTS`，也假定你在会话中始终能获取到该描述。除非命令参数为空，否则不要要求用户重复。

基于该功能描述，按以下步骤执行：

1. **生成简洁的短名称**（2-4 个词）用于分支：
   - 分析功能描述，提取最有意义的关键词
   - 创建 2-4 个词的短名称，概括功能核心
   - 优先采用 “动作-名词” 形式（如 “add-user-auth”、“fix-payment-bug”）
   - 保留技术术语与缩写（OAuth2、API、JWT 等）
   - 保持简洁但具有辨识度
   - 示例：
     - “I want to add user authentication” → “user-auth”
     - “Implement OAuth2 integration for the API” → “oauth2-api-integration”
     - “Create a dashboard for analytics” → “analytics-dashboard”
     - “Fix payment processing timeout bug” → “fix-payment-timeout”

2. **在创建新分支前检查现有分支**：

   a. 首先获取所有远程分支以确保信息最新：

      ```bash
      git fetch --all --prune
      ```

   b. 在所有来源中查找该短名称对应的最高功能编号：
      - 远程分支：`git ls-remote --heads origin | grep -E 'refs/heads/[0-9]+-<short-name>$'`
      - 本地分支：`git branch | grep -E '^[* ]*[0-9]+-<short-name>$'`
      - specs 目录：查找匹配 `specs/[0-9]+-<short-name>` 的目录

   c. 确定下一个可用编号：
      - 从上述三类来源提取所有编号
      - 找出最大值 N
      - 新分支使用 N+1

   d. 运行脚本 `.specify/scripts/bash/create-new-feature.sh --json "$ARGUMENTS"`，传入计算出的编号和短名称：
      - 追加参数 `--number N+1` 与 `--short-name "your-short-name"` 以及功能描述
      - Bash 示例：`.specify/scripts/bash/create-new-feature.sh --json "$ARGUMENTS" --json --number 5 --short-name "user-auth" "Add user authentication"`
      - PowerShell 示例：`.specify/scripts/bash/create-new-feature.sh --json "$ARGUMENTS" -Json -Number 5 -ShortName "user-auth" "Add user authentication"`

   **重要事项**：
   - 必须同时检查远程分支、本地分支、规格目录三个来源
   - 仅匹配与短名称完全一致的模式
   - 若未找到匹配项目，从编号 1 开始
   - 每个功能仅能运行一次该脚本
   - 终端会输出 JSON，务必基于 JSON 获取实际内容
   - JSON 输出包含 `BRANCH_NAME` 与 `SPEC_FILE` 路径
   - 对于包含单引号的参数（如 "I'm Groot"），使用 `'I'\''m Groot'`（或使用双引号 "I'm Groot"）

3. 加载 `.specify/templates/spec-template.md`，了解必填章节。

4. 按以下执行流程操作：

    1. 从输入解析功能描述
       - 若为空：报错 “No feature description provided”
    2. 从描述中提取关键概念
       - 识别：参与者、动作、数据、约束
    3. 对不明确的方面：
       - 基于上下文与行业规范做出合理假设
       - 仅在以下情况使用 `[NEEDS CLARIFICATION: 具体问题]` 标记：
         - 该问题会显著影响功能范围或用户体验
         - 存在多种合理解释且影响不同
         - 不存在合理默认值
       - **限制**：最多 3 个 `[NEEDS CLARIFICATION]` 标记
       - 按影响排序：范围 > 安全/隐私 > 用户体验 > 技术细节
    4. 填写 “User Scenarios & Testing” 章节
       - 若无法确定清晰用户流程：报错 “Cannot determine user scenarios”
    5. 生成功能需求
       - 每条需求必须可测试
       - 对未指定细节使用合理默认值（在 Assumptions 中记录假设）
    6. 定义成功标准
       - 提供可衡量、与技术无关的成果
       - 包含定量指标（时间、性能、数量）和定性结果（用户满意度、任务完成率）
       - 每条标准必须在无实现细节情况下可验证
    7. 识别关键实体（如涉及数据）
    8. 返回：SUCCESS（规格已准备好进入下一阶段）

5. 将规格写入 `SPEC_FILE`，按照模板结构填写，用从功能描述推导出的具体内容替换占位符，同时保持章节顺序与标题。

6. **规格质量验证**：在写入初稿后，根据以下标准校验：

   a. **创建规格质量清单**：按模板结构在 `FEATURE_DIR/checklists/requirements.md` 中生成清单，内容如下：

      ```markdown
      # Specification Quality Checklist: [FEATURE NAME]
      
      **Purpose**: Validate specification completeness and quality before proceeding to planning
      **Created**: [DATE]
      **Feature**: [Link to spec.md]
      
      ## Content Quality
      
      - [ ] No implementation details (languages, frameworks, APIs)
      - [ ] Focused on user value and business needs
      - [ ] Written for non-technical stakeholders
      - [ ] All mandatory sections completed
      
      ## Requirement Completeness
      
      - [ ] No [NEEDS CLARIFICATION] markers remain
      - [ ] Requirements are testable and unambiguous
      - [ ] Success criteria are measurable
      - [ ] Success criteria are technology-agnostic (no implementation details)
      - [ ] All acceptance scenarios are defined
      - [ ] Edge cases are identified
      - [ ] Scope is clearly bounded
      - [ ] Dependencies and assumptions identified
      
      ## Feature Readiness
      
      - [ ] All functional requirements have clear acceptance criteria
      - [ ] User scenarios cover primary flows
      - [ ] Feature meets measurable outcomes defined in Success Criteria
      - [ ] No implementation details leak into specification
      
      ## Notes
      
      - Items marked incomplete require spec updates before `/speckit.clarify` or `/speckit.plan`
      ```

   b. **执行验证检查**：逐项审查规格是否满足清单条目：
      - 判断每项是否通过
      - 记录发现的问题（引用规格相关内容）

   c. **处理验证结果**：

      - **若全部通过**：标记清单完成并继续第 6 步

      - **若存在未通过项（不含 [NEEDS CLARIFICATION]）**：
        1. 列出未通过条目与具体问题
        2. 更新规格以修正问题
        3. 重新验证直至全部通过（最多 3 次）
        4. 若 3 次后仍未通过，在清单备注中记录剩余问题并警示用户

      - **若存在 [NEEDS CLARIFICATION] 标记**：
        1. 提取规格中的各个 `[NEEDS CLARIFICATION: ...]`
        2. **数量限制**：若超过 3 个，只保留按影响排序最关键的 3 个，将其余替换为合理假设
        3. 对每个待澄清项（最多 3 个），按如下格式向用户提问：

           ```markdown
           ## Question [N]: [Topic]
           
           **Context**: [Quote relevant spec section]
           
           **What we need to know**: [Specific question from NEEDS CLARIFICATION marker]
           
           **Suggested Answers**:
           
           | Option | Answer | Implications |
           |--------|--------|--------------|
           | A      | [First suggested answer] | [What this means for the feature] |
           | B      | [Second suggested answer] | [What this means for the feature] |
           | C      | [Third suggested answer] | [What this means for the feature] |
           | Custom | Provide your own answer | [Explain how to provide custom input] |
           
           **Your choice**: _[Wait for user response]_
           ```

        4. **关键——表格格式**：确保 Markdown 表格格式正确：
           - 使用统一间距并保持竖线对齐
           - 单元格内容前后需留空格：`| 内容 |`，而不是 `|内容|`
           - 表头分隔线至少 3 个短横线：`|--------|`
           - 在 Markdown 预览中确认表格可正常渲染
        5. 按顺序为问题编号（Q1、Q2、Q3，最多 3 个）
        6. 在等待回复前同时呈现所有问题
        7. 等待用户针对所有问题给出选择（如 “Q1: A, Q2: Custom - [details], Q3: B”）
        8. 根据用户选择或自定义回答，将规格中的 `[NEEDS CLARIFICATION]` 替换为最终答案
        9. 澄清解决后重新执行验证

   d. **更新清单**：每轮验证后，更新清单文件中的通过/未通过状态。

7. 完成后报告分支名、规格文件路径、清单结果，以及是否已准备好进入下一阶段（`/speckit.clarify` 或 `/speckit.plan`）。

**注意**：脚本会在写入前创建并切换到新分支，同时初始化规格文件。

## 通用指南

## 快速指南

- 专注于用户需要什么以及为什么需要。
- 避免涉及如何实现（不要写技术栈、API、代码结构）。
- 面向业务干系人撰写，而非开发者。
- 不要在规格内嵌任何清单；清单由其他命令生成。

### 章节要求

- **必填章节**：每个功能必须填写
- **可选章节**：仅在相关时包含
- 若某章节不适用，请删除该章节（不要保留 “N/A”）

### 面向 AI 的生成指南

在基于用户提示创建规格时：

1. **做出合理假设**：利用上下文、行业标准与常见模式填补空缺。
2. **记录假设**：在 Assumptions 章节记录合理默认值。
3. **限制澄清请求**：最多 3 个 `[NEEDS CLARIFICATION]` 标记，仅用于以下关键决策：
   - 对功能范围或用户体验影响重大
   - 存在多种合理解释且影响各异
   - 缺乏合理默认值
4. **澄清优先级排序**：范围 > 安全/隐私 > 用户体验 > 技术细节
5. **以测试者视角思考**：任何含糊需求都应被“可测试且无歧义”条目判为不合格
6. **常见需澄清领域**（仅当无合理默认值时）：
   - 功能范围与边界（包含/排除哪些用例）
   - 用户类型与权限（若存在多种解释）
   - 安全/合规要求（法律或财务影响显著时）

**合理默认示例**（无需提问）：

- 数据保留：按领域行业惯例
- 性能目标：标准 Web/移动应用期望除非另有说明
- 错误处理：面向用户的友好提示与合理兜底
- 认证方式：Web 应用采用标准会话或 OAuth2
- 集成模式：若未说明，默认 RESTful API

### 成功标准指南

成功标准必须：

1. **可衡量**：包含具体指标（时间、百分比、数量、速率）
2. **技术无关**：不提及框架、语言、数据库或工具
3. **聚焦用户**：从用户/业务角度描述结果，而非系统内部细节
4. **可验证**：无需了解实现细节即可测试/验证

**良好示例**：

- “用户可在 3 分钟内完成结账”
- “系统支持 10,000 名并发用户”
- “95% 的搜索在 1 秒内返回结果”
- “任务完成率提升 40%”

**不佳示例**（过于实现导向）：

- “API 响应时间低于 200ms”（过于技术化，可改写为 “用户几乎即时看到结果”）
- “数据库每秒可处理 1000 次事务”（实现细节，改写为用户指标）
- “React 组件渲染高效”（框架特定）
- “Redis 缓存命中率超过 80%”（技术特定）

