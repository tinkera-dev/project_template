#!/usr/bin/env node
/**
 * AI first-pass PR review for project_template (run inside pr-review workflow).
 *
 * Calls an OpenAI-compatible chat completion endpoint (default: Zhipu bigmodel)
 * with the PR diff plus repository rules, then enforces the verdict contract:
 *   - the LAST non-empty line must be exactly `**Verdict: <one of four>**`
 *   - metadata (reviewed HEAD sha, model) recorded as an HTML comment
 *
 * Exit codes:
 *   0 — review produced (comment body + verdict written to files)
 *   3 — LLM output violated the verdict format (caller posts automation-failed)
 *   1 — infrastructure error (caller posts automation-failed)
 *
 * Advisory by design: the workflow never fails the PR check on any verdict.
 */
const fs = require("node:fs");

const PR = process.env.PR_NUMBER;
const REPO = process.env.GITHUB_REPOSITORY;
const HEAD = process.env.HEAD_SHA;
const MODEL = process.env.REVIEW_MODEL || "glm-4.7-flash";
const BASE = process.env.ZHIPU_BASE || "https://open.bigmodel.cn/api/paas/v4";
const KEY = process.env.ZHIPU_API_KEY;
const DIFF_FILE = process.env.DIFF_FILE || "diff.txt";

const VERDICTS = ["PASS", "NEEDS_EVIDENCE", "BLOCKED", "HUMAN_REVIEW_REQUIRED"];
const MAX_DIFF_CHARS = 120_000;

function readRules() {
  const parts = [];
  for (const f of ["AGENTS.md"]) {
    try {
      const content = fs.readFileSync(f, "utf8");
      parts.push(content.slice(0, 12_000));
    } catch {}
  }
  return parts.join("\n\n");
}

function buildPrompt(diff) {
  const system = `你是 project_template 仓库的 AI 首审 reviewer。你的 verdict 是咨询性的：不直接决定合并，只帮助维护者把注意力集中在少数值得人审的 PR 上。

审查四合一：correctness（diff 是否正确）+ 仓库规范遵从（对照下方仓库规则）+ PR 质量（证据契约是否履行）+ 证据充分性。

证据契约要点（CONTRIBUTING.md）：
- Validation 只写命令名不算证据，必须带结果；类型通过、CI 绿不等于 live run。
- Known problems 必须是 None（发现的问题应在同一 PR 内修掉，而不是列出）。
- UI 变更必须有截图证据（在 PR 描述中）；改哪个层面就要在那个层面验证过。
- 无关修复混入 = scope 问题，按最大的部分排队审查。

输出要求：
1. findings 列表：每条给 file:line、问题、属于 blocking 还是 preference。没有 finding 就写"未发现阻断性问题"。
2. 最后一行（必须是物理上的最后一行，前面无空行以外的内容）输出 verdict，格式精确为以下四选一：
   **Verdict: PASS**
   **Verdict: NEEDS_EVIDENCE**
   **Verdict: BLOCKED**
   **Verdict: HUMAN_REVIEW_REQUIRED**

verdict 判定：PASS=证据契约履行且未发现问题；NEEDS_EVIDENCE=代码可接受但证据不足；BLOCKED=存在阻断性问题（正确性/回归/违反仓库规则）；HUMAN_REVIEW_REQUIRED=超出你的判断权（含策略文件语义变更、产品决策问题）。`;

  const user = `## 仓库规则（AGENTS.md）

${readRules()}

## PR 信息

标题: ${process.env.PR_TITLE ?? "(无)"}
作者: ${process.env.PR_AUTHOR ?? "(未知)"}
HEAD: ${HEAD}

## PR 描述

${(process.env.PR_BODY ?? "(空)").slice(0, 8_000)}

## Diff（相对 base）

${diff}

请输出审查意见，verdict 作为最后一行。`;

  return { system, user };
}

async function main() {
  let diff = fs.readFileSync(DIFF_FILE, "utf8");
  if (diff.length > MAX_DIFF_CHARS) {
    diff = diff.slice(0, MAX_DIFF_CHARS) + `\n\n…（diff 超长已截断，原始长度 ${diff.length} 字符）`;
  }

  const { system, user } = buildPrompt(diff);
  const res = await fetch(`${BASE}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${KEY}` },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      temperature: 0.2,
    }),
  });
  if (!res.ok) {
    console.error(`LLM API error: ${res.status} ${await res.text()}`);
    process.exit(1);
  }
  const data = await res.json();
  const text = (data.choices?.[0]?.message?.content ?? "").trim();
  if (!text) {
    console.error("LLM returned empty content");
    process.exit(1);
  }

  const lines = text.split("\n").filter((l) => l.trim() !== "");
  const last = lines[lines.length - 1].trim();
  const match = last.match(/^\*\*Verdict:\s*(PASS|NEEDS_EVIDENCE|BLOCKED|HUMAN_REVIEW_REQUIRED)\*\*$/);
  if (!match) {
    console.error(`verdict contract violated. Last line was: ${JSON.stringify(last)}`);
    fs.writeFileSync("review-raw.txt", text);
    process.exit(3);
  }

  const verdict = match[1];
  const meta = `<!-- project_template-ai-review head=${HEAD} model=${MODEL} pr=${PR} repo=${REPO} -->`;
  const body = `## 🤖 AI 首审（advisory）

${text}

${meta}`;

  fs.writeFileSync("review-comment.md", body);
  fs.writeFileSync("review-verdict.txt", verdict);
  console.log(`verdict=${verdict}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
