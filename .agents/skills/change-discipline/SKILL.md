# Change Discipline

Trigger: any source, dependency, build-config, store, or schema change. Load before editing.

## The five steps

Any source change follows this fixed order:

1. **Reproduce** — reproduce the misbehavior before fixing it. Unreproduced goes to the report with what you tried, before any fix exists.
2. **Fix the cause** — the minimal change that removes the cause, not the first place the symptom shows.
3. **Prove it** — run the same reproduction and watch it pass. A case you noticed and did not run is unfinished work.
4. **Second look** — review the diff yourself before hand-off: read the changed files in full, not just the hunks. The automated AI review is another layer, not a substitute.
5. **Hand off** — a worktree or a pull request with the evidence contract filled (see CONTRIBUTING.md).

## Proof

A test is proof when it is **deterministic and fails without the change**. A test that mocks the implementation under test, races real timers, or passes both with and without the fix is not proof. Until this repository has a test runner, "proof" for UI changes is a described manual run in `bun run dev` with what you saw; write it into the PR's Live run section.

## Validation economics

- `bun run check` once before commit — it is the pre-commit gate.
- `bun run build` when the change affects build, types config, or dependencies.
- During iteration, run the narrowest relevant script only. Do not run full builds per edit.
- A docs, comment, or string-only edit needs no check.
- Report exactly what was and was not validated. Static checks alone do not prove runtime behavior.

## Scope

- Keep changes minimal. Do not reformat, rename, or "improve" code outside the change's cause.
- One change, one cause. A second cause means a second change.
- Preserve unrelated worktree changes; never `git stash` or `git checkout .` over work you did not make.

## Module documentation contract

Every folder that owns an invariant carries a `DOCUMENTATION.md` with three sections:

- **Ownership** — what this module owns, where its boundary is, who its neighbors are (open with neighbor routing).
- **Invariants** — every invariant as a checkable statement of what must stay true.
- **Decisions** — one `### Why X and not Y` entry per non-obvious choice. A choice is non-obvious when a later reader could reasonably "fix" it back.

Hard rules:

- Documents describe the **current state**. When a decision changes, rewrite its entry around the new choice and keep the old approach as the rejected alternative. Never append history; git holds history.
- No file listings or function-by-function walkthroughs — they restate the code and go stale first.
- An invariant claim must be verifiable: say how to check it.
