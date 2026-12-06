# AGENTS.md

Guidance for any agent or developer working on Bloom. Read this file, `PRODUCT.md`
and `design.md` before changing code.

## Project

Bloom is a social study tracker: focus timer, XP and levels, layered pixel-art avatar,
friends, leaderboards, streaks and productivity analytics. It is a web application
built with React, TypeScript, Vite, Tailwind CSS and Supabase.

## Documentation map

| File                 | Purpose                                                  |
| -------------------- | -------------------------------------------------------- |
| `README.md`          | Overview, stack, setup, scripts                          |
| `PRODUCT.md`         | Vision, principles, feature scope and out-of-scope items |
| `design.md`          | Colour, type, spacing, components, avatar art direction  |
| `DEVELOPMENT_LOG.md` | Current phase, decisions, tests, known issues            |
| `AGENTS.md`          | Rules for working in this repository                     |

Update `DEVELOPMENT_LOG.md` at the end of every meaningful change.

## Installed skills

The project ships with agent skills in `.agents/skills/`, recorded in
`skills-lock.json`:

- `frontend-design` — distinctive visual design guidance.
- `supabase` — Supabase clients, auth, SSR, RLS, CLI and debugging.
- `supabase-postgres-best-practices` — schema, migrations, RLS and query design.
- `vercel-react-best-practices` — React and Next.js performance patterns.
- `web-design-guidelines` — UI, accessibility and UX review.

**Never delete, move or modify `.agents/`, installed skills or `skills-lock.json`.**
Load the relevant skill before starting work in its area. Skill content is not
project documentation and must not be edited to fit the project.

## Development workflow

This project is built in phases defined in the master brief. Work phase by phase:

1. State what the phase covers before starting.
2. Work in small, verifiable increments.
3. Run the relevant checks after each increment.
4. Commit each atomic change, then push it.
5. Update `DEVELOPMENT_LOG.md`.
6. Stop at the end of the phase and wait for approval.

Do not start the next phase without explicit approval. Silence is not approval.
Do not implement unapproved features. There is no fake functionality, placeholder
interaction or invented demo data in production screens.

## Technology stack

- React 19 + TypeScript (strict), built with Vite.
- Tailwind CSS v4 via `@tailwindcss/vite`.
- React Router for routing.
- Zustand for client/UI state, TanStack Query for server state (introduced with the
  feature that needs them).
- Framer Motion for purposeful animation, Lucide React for icons.
- HTML Canvas for pixel-art avatar rendering.
- Supabase: PostgreSQL, Auth, Realtime, Storage and Edge Functions.
- Zod for validation. Vitest + React Testing Library for unit and component tests,
  Playwright for end-to-end tests.
- Oxlint for linting and Prettier for formatting. Run both before committing.

Do not add a dependency without a concrete need in the current phase, and explain
any deviation from this stack before implementing it.

## Architecture rules

- **Feature-based structure.** Application code lives in `src/features/<feature>/`
  with `components/`, `hooks/`, `api/`, `lib/`, `types.ts` and `pages/` as needed.
  Shared, reusable primitives live in `src/components/ui/`; application chrome lives
  in `src/components/layout/`.
- **Separation of concerns.** Components render and handle interaction. Business
  logic lives in plain functions under `lib/` or `features/*/lib/` so it can be unit
  tested without React.
- **One way to talk to data.** Server calls are centralised in
  `src/features/<feature>/api/` (or `src/lib/` for cross-feature services). Components
  never construct Supabase queries inline.
- **Typed boundaries.** Database types live in `src/types/database.ts` once Supabase
  is connected. Public functions and component props have explicit types. `any` is
  not allowed; prefer `unknown` and narrow.
- **Environment.** Only `VITE_`-prefixed variables reach the browser. These are
  public by definition. The Supabase service role key must never be used in frontend
  code or committed. Keep `.env.example` current and free of real values.
- **Styling.** Tailwind utility classes with design tokens. No hard-coded hex values
  in components, no CSS modules, no inline style objects except dynamic values
  (canvas transforms, measured sizes, progress widths).
- **Routing.** Route paths are defined once in `src/app/routes.ts`. Protected routes
  go through the auth guard introduced in Phase 2.
- **Accessibility is not optional.** Semantic HTML, labelled controls, keyboard
  operation, visible focus, sufficient contrast, reduced-motion support.
- **Performance.** Lazy-load route-level screens where it is worth it, memoise
  expensive avatar/heatmap rendering, keep list rendering keyed and cheap, index
  database queries used by leaderboards and heatmaps.

## Code conventions

- Strict TypeScript. No non-null assertions unless the invariant is documented
  immediately above. Avoid type assertions; validate at the boundary with Zod.
- Named exports for components and functions. Default exports only where the tool
  requires them (route configs, Vite config, tool configs).
- `PascalCase` for components and types, `camelCase` for values and functions,
  `SCREAMING_SNAKE_CASE` for module-level constants.
- Files: components in `PascalCase.tsx`, everything else in `kebab-case.ts`.
- Comments explain why, not what. Document non-obvious business rules (streak
  qualification, XP rounding, timezone aggregation) at the point of implementation.
- Numbers that affect product rules (XP per minute, streak minimum, break defaults)
  live in one configurable module, not inline in components.
- Handle errors explicitly. User-facing errors say what happened and what to do; do
  not swallow failures or log secrets.

## Git requirements

- Conventional Commits: `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`,
  `style:`, `perf:`.
- One logical change per commit, with a specific message. Commit after each atomic
  change — do not batch a phase into one commit.
- Review the diff before committing and run the relevant checks first.
- Never commit `.env` files, secrets, `node_modules`, build output or test artifacts.
- Never force-push, rewrite published history, or amend without permission.
- Push each commit to `origin` (`https://github.com/raycooon/bloom.git`). If a push
  fails for authentication or permission reasons, stop and report it; do not claim a
  commit reached GitHub when it is only local.
- Preserve unrelated work in the working tree.

## Definition of done for a change

- Behaviour matches the approved scope.
- Types check, linter passes, relevant tests pass.
- Loading, empty, error and success states exist where the feature needs them.
- Responsive at 320px and desktop, keyboard accessible.
- `DEVELOPMENT_LOG.md` updated when the change affects architecture, scope,
  dependencies or product rules.
