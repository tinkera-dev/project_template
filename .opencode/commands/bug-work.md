---
description: Pick verified bugs and fix them — batch starter for bug-fixing sessions
---

Focus, if any: $ARGUMENTS

The maintainer wants to fix real bugs without touching the GitHub UI. Run this as a conversation, not a report:

1. **Gather the menu.** `gh issue list --state open --json number,title,labels,comments` — prefer issues labeled `root-cause:found` (intake traced a mechanism with file:line), then unlabeled reproducible bugs.
2. **Check for a PR in flight.** Before proposing anything, look for an open PR that already fixes each candidate (`gh pr list --state open --search "<N> OR <error string>"`, and the issue's linked PRs). A candidate with an open PR is dropped from the menu and named as such — the fix belongs to its author; the work is reviewing their PR with the `pr-review` skill, never re-implementing it.
3. **Propose 3–5 candidates**, one line each: the user-visible symptom, the traced mechanism (file:line), and rough size (small / medium / large by mechanism, never hours). Order by severity: data-loss and regression first. Ask which to take — batches of related small fixes in one area are welcome.
4. **Verify before fixing.** Anchors age: confirm the cited mechanism still exists on current main. If it is gone, say so and mark the issue for a fixed-close instead of fixing air.
5. **Fix properly.** Follow AGENTS.md instruction order — load the `change-discipline` skill; minimal fix that removes the cause; prove the reproduction now passes (`bun run check`, plus a real `bun run dev` run for UI changes); fill the PR evidence contract.
6. **Close the loop.** When the maintainer confirms and asks to commit, include `fixes #<N>` in the commit message so GitHub closes the issue automatically. Never commit or push without being asked.

If no open issue passes Gate 1 (reproducible), say so and suggest running `/triage-issues` first to build the menu.
