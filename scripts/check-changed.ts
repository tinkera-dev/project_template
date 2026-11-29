#!/usr/bin/env bun
/**
 * Pre-commit quality gate for changed files.
 *
 * Single-package note: both `tsc --noEmit` and `oxlint` are fast enough at
 * this size that running them whole-project is the incremental strategy —
 * this script adds listing the touched files (as PR evidence), not narrowing
 * the checks. When tests are introduced, extend this script to scope them to
 * the changed paths instead of running them workspace-wide.
 *
 * Output is written for the PR evidence contract: command + result, no prose.
 */
import { execSync } from "node:child_process";

function changedFiles() {
  const ranges = [`HEAD~1..HEAD`, `--cached`, `--dirty`];
  for (const range of ranges) {
    try {
      const args =
        range === "--dirty"
          ? ["--name-only", "--diff-filter=ACMR", "HEAD"]
          : range === "--cached"
            ? ["--name-only", "--cached"]
            : ["--name-only", range];
      const out = execSync(`git diff ${args.join(" ")}`, { encoding: "utf8" });
      const files = out.split("\n").filter((f) => f.endsWith(".ts") || f.endsWith(".tsx"));
      if (files.length > 0) return [...new Set(files)].sort();
    } catch {
      // range not available (e.g. first commit) — try the next
    }
  }
  return [];
}

const files = changedFiles();
console.log(`changed TypeScript files: ${files.length === 0 ? "(none detected)" : ""}`);
for (const f of files) console.log(`  ${f}`);

try {
  execSync("bunx tsc --noEmit", { stdio: "inherit" });
  console.log("tsc PASSED");
} catch {
  console.error("tsc FAILED");
  process.exit(1);
}

try {
  execSync("bunx oxlint src scripts", { stdio: "inherit" });
  console.log("oxlint PASSED");
} catch {
  console.error("oxlint FAILED");
  process.exit(1);
}

console.log("check:changed PASSED");
