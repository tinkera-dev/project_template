# PR Review

Trigger: reviewing a single pull request, or drafting a maintainer verdict, close, or review comment. This skill is for the **interactive human-side review**; the automated CI first-review has its own workflow in `.github/workflows/pr-review.yml` and must not reuse this skill's comment format.

## Before judging

1. Read the PR description against the evidence contract in CONTRIBUTING.md: What and why (a story, not a diff walk), issue link (`Fixes #N` or an `accepted` feature request), affected-surfaces table with per-row statements, Validation with **results** (a command name alone is not evidence), Live run, `Known problems: None`.
2. Read the diff against the current HEAD — check the reviewed commit matches the PR head; a stale review of moved code is void.
3. Check scope: unrelated fixes mixed in mean the PR queues at its largest part; ask for a split.
4. Verify claims yourself: re-run `bun run check` / `bun run build`; do not trust reported output. For UI claims, run `bun run dev` and look.

## Verdict ladder

| Verdict | When | Action |
|---|---|---|
| **MERGE** | Evidence contract satisfied, cause fixed, no regression found, scope clean | Merge as maintainer |
| **PUSH-BACK** | Specific, fixable gaps: missing evidence, weak validation, scope creep, a better cause-level fix exists | One comment naming exactly what to change; expect a push, not a discussion |
| **DECLINE** | Violates a recorded stance (see `triage-issues` references), bypasses the accepted-gate, launders a review requirement, or the change should not exist | Close with the reason and the pointer to the governing decision |

Never a bare "LGTM". A verdict without the evidence you checked is noise.

## Responding discipline (reviewer side)

- Findings are yours to defend: cite the file/line and the rule or failure it breaks.
- Distinguish blocking findings from preferences, and label them as such.
- If the contributor disputes a finding, answer once with evidence. A finding still disputed after each side has answered twice goes to the maintainer as a named disagreement.

## Policy files

Changes to `AGENTS.md`, `CONTRIBUTING.md`, `.github/workflows/**`, `.github/CODEOWNERS`, or `.agents/**` are human-review only. The automated review is forbidden from clearing them, and so are you acting on an agent's verdict. This is the trust boundary: the automation may not approve changes to its own policy.
