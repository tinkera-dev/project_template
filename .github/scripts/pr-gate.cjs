#!/usr/bin/env node
/**
 * Contribution gate checks for project_template (run inside pr-intake workflow).
 *
 * Zero-dependency: shells out to `gh` for all GitHub I/O. Reads only PR
 * metadata and repository files — never checks out or executes PR code.
 *
 * Modes:
 *   node pr-gate.cjs gate            — evaluate the issue gate for a PR
 *   node pr-gate.cjs classify        — size + evidence-in-branch + policy labels
 *   node pr-gate.cjs reopen <issue>  — reopen gate-closed PRs linking <issue>
 *
 * Gate rule (CONTRIBUTING.md §一/§二): a PR passes when ANY of
 *   - author is in .github/trusted-contributors
 *   - changed files are docs/tests-only (exempt patterns)
 *   - body links an issue via "Fixes #N / Closes #N / Resolves #N" and that
 *     issue is labeled `bug` or `accepted`
 * Otherwise the PR must be closed with `needs-accepted-issue`.
 */
const { execSync } = require("node:child_process");
const fs = require("node:fs");

const PR = process.env.PR_NUMBER;
const REPO = process.env.GITHUB_REPOSITORY;

function gh(args) {
  return execSync(`gh ${args}`, { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
}

function ghJson(args) {
  return JSON.parse(gh(args));
}

const EXEMPT = [
  /^docs\//,
  /\.md$/,
  /^LICENSE$/,
  /^\.gitignore$/,
  /^\.github\/ISSUE_TEMPLATE\//,
  /\.test\.[jt]sx?$/,
  /\.spec\.[jt]sx?$/,
];

const POLICY = [
  /^AGENTS\.md$/,
  /^CLAUDE\.md$/,
  /^CONTRIBUTING\.md$/,
  /^SECURITY\.md$/,
  /^\.github\/workflows\//,
  /^\.github\/CODEOWNERS$/,
  /^\.github\/trusted-contributors$/,
  /^\.github\/PULL_REQUEST_TEMPLATE\.md$/,
  /^\.agents\//,
];

const SIZE_EXEMPT = [/bun\.lock$/, /package-lock\.json$/, /\.test\.[jt]sx?$/, /\.spec\.[jt]sx?$/, /i18n|locales|messages/];

const SIZE_TIERS = [
  [10, "size:XS"], [50, "size:S"], [200, "size:M"], [500, "size:L"], [1000, "size:XL"],
];

function pr() {
  return ghJson(`api repos/${REPO}/pulls/${PR}`);
}

function prFiles() {
  return ghJson(`api repos/${REPO}/pulls/${PR}/files?per_page=100`);
}

function trustedAuthors() {
  try {
    const raw = fs.readFileSync(".github/trusted-contributors", "utf8");
    return raw.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
  } catch {
    return [];
  }
}

function linkedIssues(body) {
  const re = /\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?):\s*#(\d+)|\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)\s+#(\d+)/gi;
  const ids = [];
  let m;
  while ((m = re.exec(body)) !== null) ids.push(Number(m[1] ?? m[2]));
  return [...new Set(ids)];
}

function emit(lines) {
  // stdout: human-readable log; $GITHUB_OUTPUT: step outputs for the workflow
  for (const line of lines) console.log(line.replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A"));
  if (process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(process.env.GITHUB_OUTPUT, lines.join("\n") + "\n");
  }
}

function gate() {
  const data = pr();
  const author = data.user.login;
  const files = prFiles().map((f) => f.filename);
  const out = [];

  const exempt = files.length > 0 && files.every((f) => EXEMPT.some((p) => p.test(f)));
  if (exempt) out.push(`gate=pass`, `reason=docs-tests-exempt`);

  if (out.length === 0 && trustedAuthors().includes(author)) out.push(`gate=pass`, `reason=trusted-contributor`);

  if (out.length === 0) {
    const ids = linkedIssues(data.body ?? "");
    let ok = false;
    let why = "no issue link (Fixes #N / Closes #N) found in PR description";
    for (const id of ids) {
      try {
        const issue = ghJson(`api repos/${REPO}/issues/${id}`);
        const labels = issue.labels.map((l) => l.name);
        if (labels.includes("bug") || labels.includes("accepted")) {
          ok = true;
          why = `linked #${id} (labels: ${labels.join(", ")})`;
          break;
        }
        why = `linked #${id} but it has neither "bug" nor "accepted" label`;
      } catch {
        why = `linked #${id} does not exist in this repository`;
      }
    }
    if (ok) out.push(`gate=pass`, `reason=${why}`);
    else out.push(`gate=fail`, `reason=${why}`);
  }

  const policy = files.some((f) => POLICY.some((p) => p.test(f)));
  out.push(`policy=${policy}`);
  emit(out);
}

function classify() {
  const files = prFiles();
  const out = [];
  let lines = 0;
  const evidence = [];
  for (const f of files) {
    if (!SIZE_EXEMPT.some((p) => p.test(f.filename))) {
      lines += (f.additions ?? 0) + (f.deletions ?? 0);
    }
    if (/\.(png|jpe?g|gif|webp|mp4|mov|log)$/i.test(f.filename) && f.status !== "removed") {
      evidence.push(f.filename);
    }
  }
  const tier = SIZE_TIERS.find(([max]) => lines <= max)?.[1] ?? "size:XXL";
  out.push(`size=${tier}`);
  out.push(`lines=${lines}`);
  out.push(`evidence_files=${evidence.join(",")}`);
  emit(out);
}

function reopen(issueId) {
  // Gate-closed PRs are in `closed` state; search both states and rely on the
  // needs-accepted-issue label (only the gate adds it) for precision.
  const body = `search:is:pr linked:issue repo:${REPO}`;
  const found = ghJson(`api search/issues?q=${encodeURIComponent(body)}&per_page=100`).items ?? [];
  const candidates = found.filter((it) => {
    const text = `${it.title} ${it.body ?? ""}`;
    return new RegExp(`#${issueId}\\b`).test(text);
  });
  let reopened = 0;
  for (const it of candidates) {
    const labels = it.labels.map((l) => l.name);
    if (!labels.includes("needs-accepted-issue")) continue;
    if (it.state !== "closed") continue;
    gh(`api repos/${REPO}/pulls/${it.number} -X PATCH -f state=open`);
    gh(`api repos/${REPO}/issues/${it.number}/labels -X DELETE -f "labels[]=needs-accepted-issue"`);
    gh(`pr comment ${it.number} --body "Issue #${issueId} 被标记为 accepted —— 本 PR 已自动重新打开。继续按证据契约完善后等待 review。"`);
    console.log(`reopened PR #${it.number}`);
    reopened += 1;
  }
  if (reopened === 0) console.log("no gate-closed PRs link this issue");
}

const [mode, arg] = process.argv.slice(2);
if (mode === "gate") gate();
else if (mode === "classify") classify();
else if (mode === "reopen") reopen(Number(arg));
else {
  console.error("usage: pr-gate.cjs gate | classify | reopen <issue-number>");
  process.exit(2);
}
