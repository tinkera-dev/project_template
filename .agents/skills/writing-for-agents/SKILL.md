# Writing for Agents

Trigger: creating or editing any skill, `AGENTS.md`, or any document reached through agent instructions or context pointers. This skill governs its own edits too.

## Two loads

- **Context load**: the cost of always-loaded material (AGENTS.md lines, skill descriptions) — tokens and attention paid every turn whether or not it fires.
- **Cognitive load**: the cost on the reader of knowing which documents exist and when to reach for each. The human is the index.

Material pushed out to a separate file escapes context load at the price of the pointer's own line. Push too little down and the top bloats; push too much down and material the agent needs gets hidden.

## Rules

- AGENTS.md holds only always-on rules and routing. Workflows belong in skills; module knowledge belongs in the nearest `DOCUMENTATION.md`.
- A skill's `description` is the trigger. Name the concrete work and files that should fire it, not a category ("drag-to-reorder", not "UI stuff"). The pointer's **wording**, not its target, decides when the agent reaches the material.
- Link every disclosed file from `SKILL.md` itself, **one level deep**. No references-to-references.
- Keep a `SKILL.md` under 500 lines; past that, disclose into `references/`.
- One canonical owner per rule. If another skill owns it, write a precise companion pointer plus only the local consequence. The ownership table lives in `AGENTS.md` → Skill Ownership.
- Documents describe current state; rewrite on change, never append history.

## Content filter — ask before writing any line

1. **Is it a no-op?** An instruction the model already obeys by default pays load to say nothing.
2. **Is it a cache?** The environment is a source of truth (`package.json` scripts, config files). A document that restates it is a cache that rots. Cache only what the agent cannot find by looking: the unwritten convention, the reason behind a choice.
3. **Is there a real failure behind it?** Rules come from observed failures, not imagined ones. No failure, no rule.

## Verification

A document is a hypothesis about what an agent does with it, and a run is the only test. When a rule is added from a real failure, verify that a fresh agent session, given the same task, actually loads the intended skill and follows it. Prefer validating on the weakest model in use; strong models mask unclear documents by improvising.
