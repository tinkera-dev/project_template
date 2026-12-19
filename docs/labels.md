# 标签体系（Labels）

本项目的标签由 CI 自动维护，人工也可以使用。命名空间用 `:` 分隔，每个标签属于一个明确的所有者（流程/角色）。本文档是标签的唯一事实源；CI workflow 引用这里的名称。

## 流程门禁（所有者：pr-intake CI）

| 标签 | 含义 | 谁打 |
|---|---|---|
| `needs-accepted-issue` | PR 未链接 bug report 或 accepted feature request，已被自动关闭；issue 被 accept 后 PR 自动重开时移除 | CI |
| `in-house` | 该 issue 由维护者团队自行处理，链接它的外部 PR 会被 gate 关闭 | 维护者 |

## Issue 状态（所有者：triage 流程）

| 标签 | 含义 |
|---|---|
| `bug` / `feature` | issue 类型（模板自动打；API/AI 会话创建的 issue 由 issue-intake CI 兜底分类） |
| `accepted` | feature request 已获维护者批准，可以开始开发；gate 重开链接的 PR |
| `root-cause:found` | bug 已定位根因（含 file:line），可直接修复；`/bug-work` 的选单来源 |
| `needs-reporter` | 缺复现或信息不全，等待报告者补充 |

## Review 流水线（所有者：pr-review CI / 维护者）

| 标签 | 含义 |
|---|---|
| `review:ready` | AI 首审 verdict = PASS，进入维护者终审队列；**这是唯一的"可合并"信号** |
| `review:human-required` | 策略文件变更（AGENTS.md / CONTRIBUTING / workflows / CODEOWNERS / .agents/**），自动跳过 AI 审查 |
| `review:blocked` | AI verdict = BLOCKED，存在阻断性问题（advisory，不卡 check） |
| `needs-evidence` | AI verdict = NEEDS_EVIDENCE，缺验证结果 / live run / 截图 |
| `review:automation-failed` | verdict 防伪校验失败（marker 位置 / HEAD 不匹配 / 元数据不一致），该次 AI 审查作废 |
| `evidence-in-branch` | 分支提交里检出截图/日志等证据，需移到 PR 描述 |
| `needs-visual-evidence` | UI 变更但 PR 描述中没有截图 |

## PR 体积（所有者：pr-intake CI，六档）

`size:XS`（≤10 行）→ `size:S`（≤50）→ `size:M`（≤200）→ `size:L`（≤500）→ `size:XL`（≤1000）→ `size:XXL`（>1000）

计算规则：**tests、lockfile、i18n 消息文件不计行数**。size 驱动审查顺序——小而专注的 PR 先审；混入无关修复的 PR 按其中最大的部分排队。

## 维护卫生

| 标签 | 含义 |
|---|---|
| `stale` | 28 天无活动；再 7 天无活动自动关闭（stale bot） |
| `maintenance` | 自动化维护类 PR（脚本/依赖/文档批处理），走 maintenance-review 流程 |

## 贡献者类型

| 标签 | 含义 |
|---|---|
| `ai-assisted` | 由 AI coding agent 主要完成的 PR（tinkera-dev 等账号的开发按约定打此标签，便于统计与审查策略） |
