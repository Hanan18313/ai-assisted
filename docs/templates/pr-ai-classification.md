# PR AI 分级指南

> 用于帮助 Reviewer 和自动化工具判断 PR 的 AI 使用级别和对应审查要求。

## 分级标准

### Tier 1：纯人工 / 轻微 AI 辅助（AI < 20%）

**特征**:
- AI 仅用于自动补全或代码片段建议
- 代码主体由人工编写

**审查要求**:
- 最低 1 名 Reviewer
- 标准 CI 检查（lint + test + type-check）
- SLA: 48 小时内完成 Review

### Tier 2：AI 辅助（AI 20% - 60%）

**特征**:
- AI 生成了部分函数或组件
- 人工做了实质性修改和补充

**审查要求**:
- 最低 2 名 Reviewer
- 至少一位是相关模块的 CODEOWNER
- 增强 CI 检查（+ 安全扫描 + 复杂度检查）
- AI 生成部分必须逐行 Review
- SLA: 24 小时内完成 Review

### Tier 3：AI 主导（AI > 60%）

**特征**:
- 代码主体由 AI 生成
- 人工做了审查和微调

**审查要求**:
- 最低 2 名 Reviewer
- 必须有 Tech Lead 或 Senior Engineer approve
- 完整 CI 检查（+ 变异测试 + 集成测试）
- 单个 PR 不超过 400 行变更（强制拆分）
- 必须附带人工编写的验证说明
- SLA: 24 小时内完成 Review

### Tier 4：AI 生成的基础设施代码

**特征**:
- AI 生成的 Dockerfile、K8s manifest、CI pipeline、Terraform 等

**审查要求**:
- 最低 2 名 Reviewer
- 必须有 DevOps/SRE 团队成员 approve
- IaC 安全扫描（Checkov + Hadolint）
- 必须在 staging 环境验证后才能合入
- SLA: 24 小时内完成 Review

## 自动化标签

CI 自动根据 commit trailer 和变更分析为 PR 打标签：

- `ai-tier-1` / `ai-tier-2` / `ai-tier-3` / `ai-tier-4`
- `needs-senior-review`（Tier 3+）
- `needs-devops-review`（Tier 4）
- `ai-ratio-XX%`（AI 代码占比百分比）
