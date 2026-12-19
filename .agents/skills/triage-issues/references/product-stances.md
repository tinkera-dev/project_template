# Product Stances

> Settled product decisions. One line each = conclusion + one-sentence reason + source. A request that contradicts a line closes by pointing at it; the debate never reopens. When a decision changes, rewrite the entry in place — never append a reversal log. When the maintainer makes a decision that will come up again, add a line on the spot.

## Engineering shape

- pnpm is the only package manager; repo scripts run under node's native TypeScript support, not bun. Two lockfile sources drift; exactly one is kept. (#23)
- The repo is a pnpm monorepo: `apps/web` (the launcher app) + `packages/ui` (shared shadcn components). The marketplace product outgrew the single-package scaffold; further splits stay feature decisions. (#23)
- No runtime matrix: modern browsers only (Vite default target). No IE / legacy Safari support: not worth the complexity for this product.
- TypeScript strict stays fully on, no relaxed flags. Each package carries its own tsconfig and the root check fans out per package — the monorepo shape of the same strictness stance. (#23)

## Dependencies

- Beyond the workspace skeleton the dependency set stays minimal: react, react-dom, zod, zustand, tailwindcss, vite, plus shadcn/ui vendored into `packages/ui` (Base UI + `cn` underneath). Anything else is a feature decision.
- UI components come from shadcn/ui (base-nova style, Base UI underneath), vendored as source into `packages/ui`; the `cn` class-merge helper is shadcn's own npm package. The marketplace needs a coherent multi-app component base; "assemble every component from zero" no longer fits the scale. (#23)
- No request/cache layer beyond state libraries (react-query, swr): examples stay dependency-light; the pattern is documented, not imported.
- zod is the only validation library. `safeParse` once at the boundary; the parsed type flows onward untouched.

## Process and governance

- AI automation participates in development, but policy files (AGENTS.md, CONTRIBUTING.md, .github/workflows, .agents/**) are human-review only — automation does not approve changes to its own rules.
- AI review verdicts are advisory; only the maintainer merges. `review:ready` is the only ready signal.
- Repository language: human-facing docs and GitHub text in Chinese; code, comments, and commits in English; agent-facing documents (AGENTS/skills/DOCUMENTATION.md) in English.
- Lint is oxlint; no eslint/biome: millisecond runs, correctness defaults suffice. Swapping engines is a product decision needing an accepted issue.
- Issues created by AI/API must carry an explicit type label (bug/feature): the intake gate reads literal labels, no implication reasoning. (#11)
- Quality gate = `pnpm run check` (per-package tsc --noEmit + oxlint). The first test framework remains a feature decision (stance first, then install).

## Product direction

- This repository builds a marketplace system for small apps/features: the homepage is a search-first launcher, and small apps plug into it as first-class entries. (#23)
- Keyboard-first: every page is fully usable through shortcuts; each app owns its own shortcut set. (#23)

## Rejected alternatives (kept inside entries)

- Tailwind 4 integrates via `@tailwindcss/vite`, no postcss/tailwind config file: v4's official Vite path is simpler; a config file is v3-era cache that rots.
- Bun was the pre-monorepo template's package manager and script runtime; superseded by pnpm when the marketplace re-platformed. (#23)
