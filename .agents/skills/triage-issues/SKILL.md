# Triage Issues

Trigger: triaging, cleaning up, or batch-processing the issue backlog; deciding issue intake verdicts; recording product decisions.

Load `references/product-stances.md` before judging any request — a request that contradicts a recorded stance **closes by pointing at that decision, never by reopening the debate**.

## The two gates

Every issue passes two gates, in order:

- **Gate 1 — reproducible / concrete.** A bug states reproduction steps and observed vs expected. A feature states the problem or scenario in the reporter's own words. A long generated write-up with headings, plans, and file lists is not read: ask for a few plain sentences.
- **Gate 2 — wanted.** Check `references/product-stances.md` and the maintainer's stated direction. Contradicts a stance → close with the pointer. Otherwise it is a feature decision: only the maintainer can mark it `accepted`.

Verdicts are applied by the maintainer; an agent prepares the batch and never applies it alone.

## Verdict ladder

| Verdict | Meaning |
|---|---|
| **FIX-READY** | Reproduced, root cause located (file:line if known), no open PR. Safe to fix: anyone may start, `Fixes #N` in the PR. |
| **NEEDS-REPORTER** | Gate 1 failed: missing repro, unclear outcome. Ask the one question whose answer unblocks it. |
| **CLOSE-FIXED** | Already fixed on main; close pointing at the commit or PR. |
| **CLOSE-DUPLICATE** | Same underlying cause as an existing issue; close pointing at it, not at the symptom. |
| **CLOSE-DECLINE** | Contradicts a recorded stance or the maintainer declines. One-line reason + pointer. |
| **FEATURE-DECISION** | Passes Gate 1, is a product decision, awaits the maintainer's `accepted` / declined call. |

A `FIX-READY` bug may carry a `root-cause:found` label so `/bug-work` can pick it up.

## Batch protocol

- Sweep mechanically first: labels, linked PRs, duplicates, stale.
- Propose the batch (issue → verdict → one-line reason) to the maintainer.
- **Never post, close, or label anything without the maintainer approving that specific batch.**
- When the maintainer decides anything that will come up again, add one line to `references/product-stances.md` on the spot: conclusion + one-sentence reason + issue number.

## Stance entry format

```
- <Stance in one line>. <One-sentence reason> (#<issue>)
```

Rewrite an entry when the decision changes; never append a reversal log.
