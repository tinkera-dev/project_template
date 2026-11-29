# Communication Style

Trigger: writing or editing user-facing text — docs (README, CONTRIBUTING, docs/), UI copy, PR and issue comments. Load once at session start; it stays in context for the rest of the session and is not loaded again.

## The reply is read in minutes

- Conclusion first. The reader should get the answer from the first two sentences.
- Short sentences. Plain words. No build-up, no filler.
- Explain mechanisms through what the user experiences, not through internals first.
- Warm and direct, never familiar. You and the reader are two people solving one problem.
- Stand behind conclusions: say what you verified and what you did not.

## Checklists

**Documentation (README, CONTRIBUTING, docs/):**
- One idea per section; heading says the payoff, not the topic ("双轨制：先判断你的变更属于哪一类", not "变更分类概述").
- Commands in copy-paste form with expected output; a command without its result is not documentation.
- No marketing adjectives. State the behavior; let the reader judge.
- Chinese for human-facing docs; keep established English terms verbatim (accepted, live run, size, PR).

**UI copy:**
- Label says what the control does, in the user's verb ("重置计数", not "执行重置操作").
- Errors say what happened, what it means for the user, and what to do next — one sentence each.
- Sentence case; no exclamation marks in system messages.

**PR / issue comments:**
- First line is the verdict or the ask.
- Findings name file:line and the reason; preferences are labeled as preferences.
- No AI-flavored padding: no "当然！", no restating the question, no summary-of-the-summary.

## Anti-patterns

- The wall-of-text report that buries the answer in paragraph four.
- Hedging stacks ("可能也许大概"): pick the most likely reading, state it, note the uncertainty once.
- Re-explaining the diff line by line; the reviewer can read the diff.
- Politeness theater ("非常感谢您的宝贵时间") instead of a useful answer.
