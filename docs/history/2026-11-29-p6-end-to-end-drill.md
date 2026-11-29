# 开发流程历史记录

> 本目录记录开发流程本身的演进与复盘。流程规则在 AGENTS.md / CONTRIBUTING.md / .agents/skills/，这里只放"过程史"：每次演练、每次流程变更的来龙去脉。

## 2026-11-29 · P6 端到端演练（首次全链路实弹）

### 演练设定

| 角色 | 账号 | 通道 |
|---|---|---|
| 外部贡献者（AI agent 开发） | tinkera-dev | Fork + PR，classic token (`public_repo` → 后升 `repo`+`read:org`) |
| 维护者（人工终审） | anomalycode777（zinkera org owner 授权 bypass） | 网页 Approve + Merge |
| AI Review | tinkera-review | 仓库 fine-grained token（org member + owner approve），DeepSeek API |

### 全链路时间线（全部真实跑通）

1. 维护者开 bug issue **#1**（`index.html` lang 属性与内容语言矛盾）——issue 模板表单、自动 `bug` 标签、blank issue 已禁用，均按设计生效
2. tinkera-dev：fork 同步 → 分支 `fix/html-lang-attribute` → 一行修复 → `bun run check` + `build` + dev server curl 三重验证 → commit（含 `fixes #1`）→ push fork → **PR #2**（完整证据契约描述）
3. **pr-intake**：gate pass（链接 bug issue）→ `size:XS` 标签
4. **pr-review**：AI（DeepSeek）首审 → verdict **NEEDS_EVIDENCE** → `needs-evidence` 标签；两条 finding
5. tinkera-dev 回应 finding：承认证据缺口 → 补内容层面证据（`src/` 文案盘点 + 构建产物抽查）→ merge 进 live 描述（不覆盖）
6. anomalycode777 网页终审：审阅回应 → Approve → **Squash merge**
7. `fixes #1` 关键字生效：**issue #1 在合并后 2 秒自动关闭**；远程 main 验证 `<html lang="en">`

### 演练暴露的真实问题与修复

1. **分支保护首秀即执法**：stale 修复直推 main 被拒（GH013）——信任边界从第一天就真实生效。单人维护者死锁（GitHub 禁止作者自批 PR）由 **bypass list 加 owner 账号（Always）** 解除。
2. **stale.yml workflow schema 失败**：`with:` 的值必须是标量，`labels-to-remove-when-stale: []`（数组）导致文件解析失败——形态是每次 push 挂一个 0 秒 failure、workflow 名显示为文件路径。修复：删除该行。
3. **token 作用域边界三次踩坑**（外部贡献者自动化的完整地图）：
   - fine-grained token 对组织仓库：org 默认不对 fine-grained PAT 开放；必须 org member + owner 在 `personal-access-token-requests` 里 Approve；Resource owner 要选组织
   - gh CLI 登录最低作用域 `repo` + `read:org`，纯 `public_repo` 过不了校验
   - 外部贡献者标准姿势：**classic token**；fine-grained 的 `public-repository-read` 只读 token 对写操作一律 403
4. **AI review 质量观察**：DeepSeek 抓住了"curl 只证明属性已改、未证明'内容是英文'前提"这一证据缺口——证据契约 + advisory verdict 的设计被实战验证。另：`deepseek-flash` 模型名有效，AI review 与写代码模型不同厂商（跨模型纪律达成）。

### 流程遗留事项（按优先级）

- [ ] `.opencode/agent/` 定义（pr-review-bot 等）尚未建——当前 AI review 由 workflow 内脚本直调 API；引入 opencode CLI 跑 agent 是可选升级
- [ ] lint 批处理管线（openchamber deslop/doctor 模式）——引入前按 writing-for-agents 三问评估，不预建
- [ ] `docs/labels.md` 中 `root-cause:found`、`ai-assisted` 等标签尚未在演练中使用
- [ ] 面向社区贡献者的英文版 CONTRIBUTING（当前中文优先，社区扩张时再译）
- [ ] tinkera-review 的 fine-grained token 有效期到期前续期（org Approve 流程同本次记录）
