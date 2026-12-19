# Idea rounds

How the maintainer decides feature requests (open `feature` issues without `accepted`) in rounds of decision cards.

Sections: *Before a round*, *The card*, *Acting on the answers*, *Comments*, *What to carry between rounds*.

## Before a round

1. Refresh state from GitHub (`gh issue list --label feature --search "-label:accepted"`). An item closed since the last round gets no card.
2. Take the next 15 or so items, newest first.
3. For each item, establish *What exists now* yourself: read the code and check commits since the item's date. Sweep statuses from subagents are leads, not facts: they often call shipped features "partial" and miss whole pages. A wrong "what exists" line sends the decision the wrong way.
4. Close without a card, and list in the reply what was closed and why: a feature that already ships (the *fixed-close* template); an item the author confirmed is covered; a duplicate of an accepted issue; an item a recorded stance already decides (named in the reply so the maintainer can object).
5. Read the stances file before writing *My take* — it settles most "should we?" questions by pointer.

## The card

Cards go in the reply as one compact block per item, so answers collect together with any note the maintainer writes per card; the question tool is too narrow for a round. Everything on a card (badges, headings, text, answer labels) is written in the language of the user's messages.

- **Title**: the issue link and a plain-language name of the feature.
- **Badges** (inline): status (`Not built` / `Partly built` / `Already ships` / `Looks like a bug`), comment count, creation date, `Author offers to build it` when the reporter offered to build it. Leave that last badge off an idea that builds on an unfinished feature.
- **Text blocks**, in this order, skipping one that adds nothing: *What it is*, *What they ask*, *What exists now*, *What it costs us*, *My take*.
- **Answer line**: `Want it` / `We build it` / `No` / `Not now` — the recommended one first and marked. An item that already ships gets `Close` / `Keep` instead.
- Related items (the same ask in two issues) share one card that names both.

The maintainer has not read these items: explain the feature in plain words with a concrete example, spell out any term or technology he may not know (research it first), and say what it costs us. *What it costs us* comes from reading the code: an estimate made without it gets caught. *My take* is a real recommendation, often a narrower shape ("without a setting", "only the shortcut").

Example (rendered in the round's language):

> **[#N](issue-url) Feature name** · `Not built` · 2 comments · Dec 19
> **What they ask.** …
> **What exists now.** …
> **What it costs us.** …
> **My take.** …
> Answers: **Want it** ← / We build it / No / Not now

## Acting on the answers

Nothing stays open after a decision: an item left open is one the maintainer loses count of.

| Answer | Action |
|---|---|
| `Want it` | add `accepted` (plus `bug` for a regression), comment with the agreed scope; the issue is open to contributors |
| `We build it` | add `accepted` and `in-house`, comment with the scope and "I'll build this one myself, no PR needed" in the round's language |
| `No` | close as not planned |
| `Not now` | close as not planned, "not planned for today" |
| `Close` (already ships) | close as completed |
| duplicate | close as not planned, pointing at the kept issue |

- The maintainer's note on a card is the recorded scope: fold it into the issue body and the comment. A note saying the team builds it ("we'll build it", "that's us", in any language) on a `Want it` answer counts as `We build it`. When the author offered to build it and the answer is `Want it`, say it's theirs.
- A note that redefines the ask (the real need differs from the request) becomes a new issue; close the original kindly, pointing at it.
- An interesting idea with no clear approach becomes the maintainer's own feature request: the goal recorded, "no plan yet, the approach is to be explored", no PR needed.
- A note that says something is a bug: relabel the issue `bug` and keep it.
- When he asks to start work right away: create the issue first, then start implementation (worktree, uncommitted until asked), following the change-discipline skill.

## Comments

Comments go out in the maintainer's name and follow the `communication-style` skill. On top of that:

- Open with thanks or acknowledgement of the need, then the reason in plain words, then a pointer when there is one. A bare refusal as the opener reads as a slammed door.
- A `Want it` answer means the maintainer agreed with the card's *My take*, so the acceptance comment carries it: a few casual, friendly sentences on what we'll take and in what shape (the scope, the limits, what's left out), then "a PR is welcome" or "I'll build this one myself". Reporters don't know our label system: never write "accepted" or name labels in a comment. The same warm, casual tone goes for declines.
- A decline explains the real reason well enough that it isn't just "no".
- The maintainer's frustration in card notes is venting, never quoted or paraphrased publicly. Private plans in notes stay out of public text too.

## What to carry between rounds

- No round state to keep: every decided item ends up `accepted` or closed, so the queue is always the open `feature` issues without `accepted`.
- A new product stance from a round goes into the stances file on the spot.
