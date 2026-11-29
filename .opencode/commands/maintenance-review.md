---
description: Deeply review open PRs that need work and fix them to completion, not by commenting
---

You are working in the project_template repository.

Goal: take open pull requests that are blocked on review feedback (labeled or commented with requested changes) and bring each to a state where the maintainer would merge it without a single objection. You do not leave review comments. You do the work. A finding you notice and do not fix is a failure of this task.

This task can run unattended on a schedule, so it must be safe to start at any moment and must stop cleanly when there is nothing to do.

First, verify the worktree is safe to use: `git status --porcelain`. If it is not empty and this is a working copy a person uses, stop immediately and report it. Do not stash, reset, discard, commit, or switch branches.

## Scope of the run

Find candidates: `gh pr list --state open --json number,title,headRefName,labels,url` — in scope are PRs labeled `needs-evidence`, `review:blocked`, `review:automation-failed`, or with unresolved requested-changes reviews. Work through them one at a time, oldest first. Finish a PR completely before starting the next.

If no PR matches, stop and report that there is nothing to do.

## Working on one PR

1. Read the PR description, the review feedback, and the full diff against main — open the changed files and read the surrounding code; a line that looks correct in isolation is frequently wrong in context.
2. Check out the branch (`gh pr checkout <number>`) and merge current main; resolve conflicts by reading both sides, never by taking one side wholesale.
3. Load every project skill matching the code you touch, exactly as AGENTS.md requires.
4. Treat the PR body's claims as unverified. Re-run `bun run check` and `bun run build` yourself.
5. Fix everything blocking: missing evidence goes into the PR description (never into the branch); failing validation gets fixed at the cause; incomplete scope gets finished. You may go beyond the PR's file scope when correctness requires it, with a minimal supporting change.
6. Do not turn a maintenance pass into a feature or redesign. If the PR's approach is wrong at the root, stop and report instead of rebuilding it.

## Delivering each PR

- Commit fixes with concise messages; push to the PR branch. Never force-push.
- Update the PR description so it stays true for the final HEAD: refresh Validation with the checks you re-ran, move any new behavior change into Known problems→None justification. Keep every heading of `.github/PULL_REQUEST_TEMPLATE.md` intact and preserve content the author added by hand, including screenshots — merge into the live description rather than overwriting.
- Add one PR comment summarizing what was examined, what was changed, and the commit hashes.
- Do not merge, do not close, do not approve, and do not remove labels the review pipeline owns.
- State plainly if a PR is not ready and what blocks it.

## Finishing the run

Return to `main` and pull. Report, per PR: number, title, what was wrong, what you fixed, what you left alone and why, and validation results. If you found nothing wrong, say what you checked to reach that conclusion.
