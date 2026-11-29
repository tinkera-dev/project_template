# 安全策略

## 报告漏洞

**不要通过公开 issue 报告安全漏洞。**

请使用 GitHub 的 [私有漏洞报告](https://github.com/zinkera/project_template/security/advisories/new) 功能私下报告。

包含以下信息可加快处理：

- 漏洞类型与影响范围
- 复现步骤（或 PoC）
- 影响评估

维护者会在 7 天内初步响应。

## 范围

本仓库是一个前端项目模板：`bun run dev` 启动的开发服务器、`bun run build` 产出的静态构建物，以及仓库内的脚本与 CI 工作流。

以下不在范围内：GitHub 自身的基础设施、依赖包的漏洞（请向对应上游报告，或提交 bug issue 附上参考链接）。
