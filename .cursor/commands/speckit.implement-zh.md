---
description: 按照 tasks.md 中定义的任务执行实施计划
---

## 用户输入

```text
$ARGUMENTS
```

在继续之前，你**必须**考虑用户输入（如果不为空）。

## 大纲

1. 从仓库根目录运行 `.specify/scripts/bash/check-prerequisites.sh --json --require-tasks --include-tasks`，解析 `FEATURE_DIR` 和 `AVAILABLE_DOCS` 列表。所有路径必须是绝对路径。对于包含单引号的参数（如 "I'm Groot"），使用转义写法 `'I'\''m Groot'`（或尽量使用双引号 "I'm Groot"）。

2. **检查清单状态**（若存在 `FEATURE_DIR/checklists/`）：
   - 扫描 `checklists/` 目录内所有清单文件
   - 对每个清单统计：
     - 总数：匹配 `- [ ]`、`- [X]`、`- [x]` 的行
     - 已完成：匹配 `- [X]` 或 `- [x]`
     - 未完成：匹配 `- [ ]`
   - 生成状态表：

     ```text
     | Checklist | Total | Completed | Incomplete | Status |
     |-----------|-------|-----------|------------|--------|
     | ux.md     | 12    | 12        | 0          | ✓ PASS |
     | test.md   | 8     | 5         | 3          | ✗ FAIL |
     | security.md | 6   | 6         | 0          | ✓ PASS |
     ```

   - 计算总体状态：
     - **PASS**：所有清单不存在未完成项
     - **FAIL**：任意清单存在未完成项

   - **若存在未完成清单**：
     - 显示表格与未完成项计数
     - **停止**并询问：“部分清单尚未完成。是否仍要继续实施？(yes/no)”
     - 等待用户回应
     - 若用户答 “no”/“wait”/“stop”，立即停止执行
     - 若用户答 “yes”/“proceed”/“continue”，继续执行第 3 步

   - **若所有清单已完成**：
     - 显示全部通过的表格
     - 自动进入第 3 步

3. 加载并分析实施上下文：
   - **必须**读取 tasks.md，获取完整任务列表与执行计划
   - **必须**读取 plan.md，了解技术栈、架构与文件结构
   - **如存在**：读取 data-model.md，了解实体与关系
   - **如存在**：读取 contracts/（API 规范与测试要求）
   - **如存在**：读取 research.md（技术决策与约束）
   - **如存在**：读取 quickstart.md（集成场景）

4. **项目设置校验**：
   - **必须**依据实际项目配置创建/校验忽略文件：

   **检测与创建逻辑**：
   - 运行以下命令判断仓库是否为 Git 仓库（如是则创建/校验 `.gitignore`）：

     ```sh
     git rev-parse --git-dir 2>/dev/null
     ```

   - 若存在 Dockerfile* 或 plan.md 中提及 Docker → 创建/校验 `.dockerignore`
   - 若存在 `.eslintrc*` 或 `eslint.config.*` → 创建/校验 `.eslintignore`
   - 若存在 `.prettierrc*` → 创建/校验 `.prettierignore`
   - 若存在 `.npmrc` 或 `package.json` → 创建/校验 `.npmignore`（若要发布）
   - 若存在 Terraform 文件（*.tf）→ 创建/校验 `.terraformignore`
   - 若使用 Helm Chart → 创建/校验 `.helmignore`

   **若忽略文件已存在**：检查是否包含必要模式，仅在缺失关键模式时追加。
   **若忽略文件缺失**：根据检测到的技术栈创建完整模式集合。

   **按技术栈常见模式**（依据 plan.md 中的技术选择）：
   - **Node.js/JavaScript/TypeScript**：`node_modules/`、`dist/`、`build/`、`*.log`、`.env*`
   - **Python**：`__pycache__/`、`*.pyc`、`.venv/`、`venv/`、`dist/`、`*.egg-info/`
   - **Java**：`target/`、`*.class`、`*.jar`、`.gradle/`、`build/`
   - **C#/.NET**：`bin/`、`obj/`、`*.user`、`*.suo`、`packages/`
   - **Go**：`*.exe`、`*.test`、`vendor/`、`*.out`
   - **Ruby**：`.bundle/`、`log/`、`tmp/`、`*.gem`、`vendor/bundle/`
   - **PHP**：`vendor/`、`*.log`、`*.cache`、`*.env`
   - **Rust**：`target/`、`debug/`、`release/`、`*.rs.bk`、`*.rlib`、`*.prof*`、`.idea/`、`*.log`、`.env*`
   - **Kotlin**：`build/`、`out/`、`.gradle/`、`.idea/`、`*.class`、`*.jar`、`*.iml`、`*.log`、`.env*`
   - **C++**：`build/`、`bin/`、`obj/`、`out/`、`*.o`、`*.so`、`*.a`、`*.exe`、`*.dll`、`.idea/`、`*.log`、`.env*`
   - **C**：`build/`、`bin/`、`obj/`、`out/`、`*.o`、`*.a`、`*.so`、`*.exe`、`Makefile`、`config.log`、`.idea/`、`*.log`、`.env*`
   - **Swift**：`.build/`、`DerivedData/`、`*.swiftpm/`、`Packages/`
   - **R**：`.Rproj.user/`、`.Rhistory`、`.RData`、`.Ruserdata`、`*.Rproj`、`packrat/`、`renv/`
   - **通用**：`.DS_Store`、`Thumbs.db`、`*.tmp`、`*.swp`、`.vscode/`、`.idea/`

   **工具特定模式**：
   - **Docker**：`node_modules/`、`.git/`、`Dockerfile*`、`.dockerignore`、`*.log*`、`.env*`、`coverage/`
   - **ESLint**：`node_modules/`、`dist/`、`build/`、`coverage/`、`*.min.js`
   - **Prettier**：`node_modules/`、`dist/`、`build/`、`coverage/`、`package-lock.json`、`yarn.lock`、`pnpm-lock.yaml`
   - **Terraform**：`.terraform/`、`*.tfstate*`、`*.tfvars`、`.terraform.lock.hcl`
   - **Kubernetes/k8s**：`*.secret.yaml`、`secrets/`、`.kube/`、`kubeconfig*`、`*.key`、`*.crt`

5. 解析 tasks.md 结构并提取：
   - **任务阶段**：Setup、Tests、Core、Integration、Polish
   - **任务依赖**：顺序与并行执行规则
   - **任务详情**：ID、描述、文件路径、并行标记 [P]
   - **执行流程**：顺序与依赖要求

6. 按任务计划执行实施：
   - **逐阶段执行**：完成当前阶段后再进入下一阶段
   - **遵循依赖**：按顺序执行串行任务，带 [P] 的任务可并行执行
   - **遵循 TDD**：在对应实现任务前优先执行测试任务
   - **基于文件协调**：影响同一文件的任务必须串行执行
   - **设置校验点**：在进入下一阶段前验证当前阶段完成情况

7. 实施执行规则：
   - **先 Setup**：初始化项目结构、依赖、配置
   - **测试先于代码**：为契约、实体、集成场景编写测试
   - **核心开发**：实现模型、服务、CLI、端点
   - **集成工作**：数据库连接、中间件、日志、外部服务
   - **完善与验证**：单元测试、性能优化、文档更新

8. 进度跟踪与错误处理：
   - 每完成一个任务汇报进度
   - 若任何串行任务失败，立即停止
   - 对并行任务 [P]，继续已成功的部分，报告失败的任务
   - 提供清晰的错误信息和调试上下文
   - 若无法继续实施，建议下一步措施
   - **重要**：完成的任务务必在 tasks 文件中标记为 `[X]`

9. 完成验证：
   - 确认所有必需任务已完成
   - 检查已实现功能是否符合原始规格
   - 验证测试通过且覆盖率满足要求
   - 确认实现遵循技术计划
   - 提供完成状态摘要

注意：此命令假设 tasks.md 中已有完整的任务拆解。如任务不完整或缺失，建议先运行 `/speckit.tasks` 重新生成任务列表。

