# src DOCUMENTATION

## Ownership

`src/` owns the React application: the DOM entry point, the root component tree, and client-side stores. It does not own build wiring (`vite.config.ts`), type contracts (`tsconfig.json`), or page shell (`index.html`).

Neighbor routing:

- Build, plugins, and Tailwind integration live in `vite.config.ts` (root).
- HTML shell and mount target live in `index.html` (root).
- Contribution rules and the evidence contract live in `../CONTRIBUTING.md`.
- Store/schema conventions are defined in `.agents/skills/change-discipline/SKILL.md` and `../AGENTS.md` → Correctness Invariants.

## Invariants

- `index.html` contains exactly one mount target `#root`; `main.tsx` is the only module that touches it.
- React renders in `StrictMode` — every component must survive double-invocation of render and effects.
- All shared state flows through zustand stores in `src/`; components never duplicate store state into local mirrors (`useState` copies of store fields are a bug).
- Store state fields are validated by a zod schema exported from the same module that defines the store; the schema is the single source of truth for the state's shape.
- The counter state is non-negative by construction (`reset` returns to 0; `increment` only increases). How to check: read the store actions — there is no path that produces a negative `count`.
- `src/index.css` is the only file importing Tailwind (`@import "tailwindcss"`); components use utility classes only.
- `bun run check` passes with zero errors at every commit.

## Decisions

### Why zustand `create` and not React Context or lifted `useState`

The template's purpose is to demonstrate the canonical global-state pattern for derived apps: a store outside React, consumed via hook selectors. Context re-renders the whole subtree on value change and needs provider wiring; lifted state does not scale past one component. Checked: `src/store.ts` + `src/App.tsx` consume `useCounterStore` with no provider in `main.tsx`.

### Why zod validates at the consumption edge, not inside the store

Parsing inside every action would pay validation cost per mutation and blur who owns the shape. The store holds trusted, self-produced state; the schema exists to (a) document the shape and (b) guard any future boundary where the state crosses I/O. The App component demonstrates `safeParse` as the pattern external input should follow. Checked: `src/store.ts` exports `counterSchema`; validation runs in `App.tsx`, not in actions.

### Why Tailwind 4 via `@tailwindcss/vite` plugin and no config file

Tailwind 4's official Vite integration replaces the v3 postcss + config setup; a `tailwind.config.js` would be a v3-era cache that rots. Theming via CSS `@theme` when needed. Recorded stance: `.agents/skills/triage-issues/references/product-stances.md`.

### Why explicit mount check and not a non-null assertion

`main.tsx` guards `#root` with an explicit null check and throws a directed error naming `index.html`. A non-null assertion (`getElementById('root')!`) is shorter, but it moves the failure inside `createRoot`, where React reports `Target container is not a DOM element.` with no hint that the mount target in `index.html` is what to check. The guard keeps the boundary honest: a misconfigured shell fails at the entry point with the fix in the message. Checked: rename `#root` in `index.html`, run `bun run dev`, and read the console.

### Why one tsconfig with `noEmit` and `tsc --noEmit` in `build`

Single-package scale: project references add build complexity for zero benefit. `tsc --noEmit` inside `build` makes type errors fail production builds, and the same check is the pre-commit gate (`bun run check`). Recorded stance: `.agents/skills/triage-issues/references/product-stances.md`.
