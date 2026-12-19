# packages/ui DOCUMENTATION

## Ownership

`packages/ui` (publishes as `@workspace/ui`) owns the shared shadcn/ui component source, the `cn` helper dependency wiring, and the Tailwind theme entry (`src/styles/globals.css`). It does not own the app that consumes it, the build pipeline (the consuming app's Vite plugin processes its CSS), or app-level composed components.

Neighbor routing:

- The launcher app consumes components via the package `exports` (`@workspace/ui/components/*`, `@workspace/ui/lib/*`, `@workspace/ui/hooks/*`, `@workspace/ui/globals.css`).
- The shadcn CLI writes here: components are added by running `pnpm dlx shadcn@latest add <component>` inside `apps/web/`, which routes files here via the two `components.json` files.
- Tailwind scanning of app sources is wired in `src/styles/globals.css` (`@source` directives).
- Workspace rules live in `../../AGENTS.md`; dependency stances in `.agents/skills/triage-issues/references/product-stances.md`.

## Invariants

- Components are vendored source files, not runtime imports of a component library; they land in `src/components/` only via the shadcn CLI (or a hand-port that matches the registry output).
- `package.json#exports` must cover every path another workspace imports; an export pointing at a missing file fails only at import time, so keep exports and files in sync.
- `src/styles/globals.css` is the single Tailwind entry and theme-token source for the whole workspace; its `@source` directives must keep scanning both `src/` and `apps/web/src/`, or app classes silently vanish from the built CSS.
- Component runtime dependencies (`@base-ui/react`, `class-variance-authority`, `cn`, and `react` itself for the JSX transform) must be present in this package's `package.json`. The CLI has been observed skipping them on add, and pnpm's strict isolation makes a missing `react` fail the production build only (`Rollup failed to resolve import "react/jsx-runtime"`) — verify the manifests and run `pnpm run build`, not just `check`, after every `shadcn add`.
- `pnpm run check` passes with zero errors at every commit.

## Decisions

### Why shadcn/ui vendored into the workspace and not a component-library dependency

The product is a marketplace of small apps sharing one visual system; vendored source keeps every app on the same components while still owning the code. Recorded stance: `.agents/skills/triage-issues/references/product-stances.md` (#23).

### Why the base-nova style and not new-york/radix

base-nova is the current CLI default and rides on Base UI primitives; the registry ships it first, so adds need no per-component style reconciliation. Checked: `components.json` in both workspaces declares `"style": "base-nova"` and the CLI installs `@base-ui/react` deps for its components.

### Why the CLI is run from `apps/web/` and not from this package

Running from the app lets the CLI resolve both `components.json` files and route app-level compositions to `apps/web/src/components/` while routing primitives here; running from `packages/ui` loses the app half of that routing. Checked: `pnpm dlx shadcn@latest add button` from `apps/web/` created `packages/ui/src/components/button.tsx`.
