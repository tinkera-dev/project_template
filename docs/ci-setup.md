# CI 配置指引（secrets 与账号）

> 本文档记录让 P4 自动化流水线跑起来所需的一次性配置。全部在 GitHub 网页上操作，约 10 分钟。

## 角色回顾

| 账号 | 角色 | 在 CI 中的体现 |
|---|---|---|
| anomalycode777 | 维护者（人工终审 merge） | CODEOWNERS、分支保护审批人 |
| tinkera-review | AI Review 身份 | `REVIEW_TOKEN` secret，发布首审评论与 review:* 标签 |
| tinkera-dev | 外部贡献者（Fork + PR） | fork 后提 PR，被 gate 与 AI review 正常处理 |
| nutsjian | 协作者（同仓库分支 PR） | 建议加入 trusted-contributors 免 gate（见下） |

## 1. 配置 `REVIEW_TOKEN`（tinkera-review 的 PAT）

> **前置条件**：Fine-grained token 的仓库选择器只会列出**该账号已有权访问**的仓库。
> `zinkera/project_template` 属于 zinkera，tinkera-review 不是协作者时看不到它。
> 所以先用维护者账号把 tinkera-review 邀请为协作者，接受邀请后再回来生成 token。

1. （维护者账号）仓库 Settings → Collaborators → Add people → `tinkera-review`（Write 权限）
   - 本仓库属于 **zinkera 组织**：此操作把 tinkera-review 加为该仓库的 outside collaborator
   - 组织仓库的管理入口在 `github.com/zinkera/project_template/settings/access`，需要 **org owner 或 repo admin** 权限才可见
2. （tinkera-review）接受邀请（邮箱或 GitHub 通知页）
3. tinkera-review 登录 → Settings → Developer settings → **Personal access tokens → Fine-grained tokens** → Generate new token
4. Repository access：Only select repositories → 现在能看到并选择 `zinkera/project_template`
5. Permissions：
   - Pull requests: **Read and write**（发评论、打标签）
   - Issues: **Read and write**（标签属于 issue 系统）
   - Contents: **Read**
6. 生成后复制 token（只显示一次）

> ⚠️ **常见坑：仓库选择器里看不到组织仓库**
>
> Fine-grained token 按 **Resource owner** 授权。创建页第一项 "Resource owner" 必须从自己的账号切换为 **`zinkera` 组织**，组织名下的仓库才会出现在列表里。
>
> 如果 Resource owner 下拉框里**没有 zinkera 选项**：是组织的 PAT 策略拦截了。org owner 到 `github.com/orgs/zinkera/settings/personal-access-tokens` → Settings → 把 **Outside collaborators**（和 Members）的策略改为允许访问；若策略是 "Require approval"，token 创建后还需 org owner 在 **Token requests** 里批准。
>
> **兜底方案**：用 **Classic PAT**（勾选 `repo` 作用域）替代 fine-grained token，同样写入 `REVIEW_TOKEN`，对评论+标签用途完全够用。

仓库侧：Settings → Secrets and variables → **Actions → New repository secret**
- Name: `REVIEW_TOKEN`
- Secret: 粘贴 token

> 未配置时流水线仍可运行，但评论将以 `github-actions[bot]` 身份发布（AI Review 体验降级）。

## 2. 配置 `AI_API_KEY`（AI 首审的模型调用，供应商无关）

审查脚本支持两种协议 + 预设表，换厂商只需改仓库 Variables，不改代码：

| `AI_PROVIDER` | 端点（预设） | 默认模型 | 协议 |
|---|---|---|---|
| `zhipu`（默认） | open.bigmodel.cn/api/paas/v4 | glm-4.7-flash | OpenAI 兼容 |
| `deepseek` | api.deepseek.com | deepseek-chat | OpenAI 兼容 |
| `openai` | api.openai.com/v1 | gpt-4o-mini | OpenAI 兼容 |
| `anthropic` | api.anthropic.com | claude-3-5-haiku-latest | Anthropic `/v1/messages` |
| `openai-compatible` | 需自行设置 `AI_BASE_URL` + `AI_MODEL` | — | OpenAI 兼容（OpenRouter / Moonshot / Qwen / Ollama / vLLM 等） |

仓库 Settings → Secrets and variables → Actions：

**Secrets 标签页**：
- `AI_API_KEY` = 你所用厂商的 API Key

**Variables 标签页**（可选，都留空则用 zhipu 预设）：
- `AI_PROVIDER` = 上表之一（如 `deepseek`）
- `AI_MODEL` = 覆盖预设模型名
- `AI_BASE_URL` = 覆盖预设端点（OpenRouter、自建网关等）

> 💡 **跨模型纪律**（AGENTS.md 体系经验）：首审模型最好与写代码的模型**不同厂商**——不同模型盲区不同，同模型自审容易自我一致。例如 tinkera-dev 用 GLM 写代码，AI review 指向 deepseek 或 anthropic。
>
> ⚠️ 任何 key 只放 Secrets，绝不进代码或文档。`.opencode/opencode.json` 是本地文件且被 gitignore，不要把它提交。

## 3. 把 nutsjian 加入免 gate 名单（可选，建议）

协作者的产品决策在会话中完成（AGENTS.md → PR Handoff），通常不需要走 accepted 门。编辑 `.github/trusted-contributors`，追加一行：

```
nutsjian
```

tinkera-dev 模拟的是**外部贡献者**，保持不在名单中，让它的 PR 走完整 gate 流程。

## 4. 标签预创建（可选）

工作流会在首次使用时自动创建缺失的标签（`gh label create -f`）。如果想先手工建齐，可在本地执行：

```bash
gh label create needs-accepted-issue -f -c E99695
gh label create review:ready -f -c 0E8A16
gh label create review:human-required -f -c F9D0C4
gh label create review:blocked -f -c D93F0B
gh label create needs-evidence -f -c FBCA04
gh label create review:automation-failed -f -c B60205
gh label create evidence-in-branch -f -c DDB814
gh label create root-cause:found -f -c 1D76DB
gh label create accepted -f -c 0E8A16
gh label create needs-reporter -f -c FBCA04
gh label create maintenance -f -c D4C5F9
gh label create ai-assisted -f -c BFD4F2
for s in XS S M L XL XXL; do gh label create "size:$s" -f -c C7DEF8; done
```

## 5. 邀请协作者（nutsjian：同仓库分支 PR 模式）

仓库 Settings → Collaborators → **Add people** → 输入 `nutsjian` → 邀请（Write 权限）。

nutsjian 的协作模式：直接在仓库里开分支 → 推分支 → 开 PR（分支保护会禁止直推 main）。产品决策按 AGENTS.md 在会话中完成，建议加入免 gate 名单（见 §3）。

## 6. 准备 tinkera-dev 的 fork（外部贡献者模式）

用 tinkera-dev 账号在 GitHub 网页上 Fork `zinkera/project_template`，然后本地：

```bash
# 本地已为 tinkera-dev 配好身份（~/.gitconfig-tinkera-dev + github_tinkera_dev 密钥）
git clone git@github.com:tinkera-dev/project_template.git
cd project_template
git remote add upstream git@github.com:zinkera/project_template.git
git fetch upstream && git switch -c fix/<topic> upstream/main
```

tinkera-dev 的 PR 走**完整贡献者流程**：gate 门禁、AI 首审、size 标签全部适用——这正是演练目的。

## 7. 分支保护（维护者必配）

Settings → Branches → Add branch ruleset（或 classic branch protection rule）for `main`：

| 设置 | 值 | 原因 |
|---|---|---|
| Require a pull request before merging | ✅ | 一切变更走 PR，禁止直推 |
| Required approvals | **1** | anomalycode777 的人工终审 |
| Require review from Code Owners | 可选 ✅ | CODEOWNERS 已配置 `* @anomalycode777` |
| Dismiss stale approvals on new commits | ✅ | 新 push 作废旧 approval，证据必须对齐最终 HEAD |
| Require approval from collaborators only | 默认 | AI review 是 advisory，不作为必需 check |
| Do not allow bypassing the above settings | 维护者自行权衡 | 完全锁死 vs 保留紧急直推通道 |

> 注意：不要把任何 workflow/AGI check 设为 "Required"——AI review 是咨询性的，强制通过会违背"AI 意见不卡 PR"的设计。

## 8. 验证流水线

全部配置后，用一个测试 issue + PR 走一遍：

1. tinkera-dev fork 仓库 → 开一个 bug issue（或让维护者开）
2. fork 分支修 bug → PR 描述写 `Fixes #N`
3. 观察：pr-intake 打 size 标签 → pr-review 以 tinkera-review 身份发首审 → verdict 标签
4. anomalycode777 在 `review:ready` 队列里终审 merge
