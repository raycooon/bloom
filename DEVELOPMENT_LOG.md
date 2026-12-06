# DEVELOPMENT_LOG.md

Current phase: **Phase 0 — Project foundation** (complete, awaiting review)

## Phase 0 — Project foundation

### Scope

Repository and Git setup against `https://github.com/raycooon/bloom.git`, project
documentation, React + Vite + TypeScript scaffold, Tailwind and design tokens,
routing configuration, linting and formatting, test infrastructure, and a verified
development server. No productivity, social or avatar features.

### Environment inspected

- Working directory contained only `.agents/skills/` (five installed skills) and
  `skills-lock.json`. Both are preserved untouched; Prettier ignores `.agents/`.
- No Git repository existed. Git user is `raycooon <syedrainy07@gmail.com>`;
  Git Credential Manager is configured and authenticated for GitHub.
- `gh` CLI is not installed; Git over HTTPS is used instead.
- Remote repository is public and empty (no branches), so no remote work needed
  reconciling. `main` was created as the initial branch, tracking `origin/main`.
- Node.js v24.20.0, npm 11.19.0, Git 2.47.1. The scaffold uses Vite 8, React 19,
  TypeScript 7 and Oxlint.

### Decisions

- **Feature-based architecture** with shared primitives in `src/components/ui` and
  application chrome in `src/components/layout`. Route paths are centralised in
  `src/app/routes.ts`; the route table is exported separately so tests can mount it
  with a memory router.
- **Tailwind CSS v4** through `@tailwindcss/vite`, with design tokens as CSS custom
  properties in `src/styles/tokens.css` and a Tailwind `@theme` bridge. Avoids a
  JavaScript config file and keeps tokens usable outside React. Prettier's Tailwind
  plugin is bound to `src/styles/index.css` for class sorting.
- **Oxlint instead of ESLint.** The current Vite React template ships Oxlint, and
  typescript-eslint does not support the TypeScript 7 compiler used here. Oxlint is
  fast, TypeScript-aware and React-aware. Revisit if a required rule set (for example
  `jsx-a11y`) is not available.
- **TypeScript 7 note:** `baseUrl` was removed in this compiler version. The `@/*`
  path alias is declared relative to `tsconfig.app.json` and mirrored in Vite and
  Vitest.
- **Dependencies introduced only when a phase needs them.** This phase adds routing,
  Figtree, tooling and tests. Zustand, TanStack Query, Framer Motion, Supabase and
  Zod arrive with the phases that use them.
- **Font:** Figtree variable, self-hosted via `@fontsource-variable/figtree`, as the
  single sans-serif family. Chosen for friendly terminals and legible numerals in
  timers; avoids the default Inter look.
- **Accessibility adjustment to the palette:** `ink-muted` (#858A82) fails AA for body
  text, so `ink-subtle` (#6B7068, 4.8:1 on canvas) is the token for secondary copy and
  `ink-muted` is reserved for large text and icons. Documented in `design.md`.
- **No placeholder pages.** Phase 0 serves only the home route and a 404. Planned
  destinations exist as typed path constants for Phase 1 to build on, so no screen
  pretends to have functionality it lacks.
- **Playwright** is configured with Chromium installed locally. Browsers are not
  committed; a fresh clone needs `npx playwright install chromium` before
  `npm run test:e2e`.

### Tasks

- [x] Inspect directory, skills and existing configuration
- [x] Initialize Git, connect `origin`, verify remote and push access
- [x] Add baseline `.gitignore`
- [x] Write `README.md`, `AGENTS.md`, `PRODUCT.md`, `design.md`
- [x] Scaffold React + Vite + TypeScript
- [x] Configure Tailwind and Bloom design tokens
- [x] Configure linting and formatting
- [x] Configure routing
- [x] Configure Vitest, React Testing Library and Playwright
- [x] Verify the application builds, lints, tests and runs

### Tests performed

| Check                           | Command                                | Result                                                     |
| ------------------------------- | -------------------------------------- | ---------------------------------------------------------- |
| Production build and type-check | `npm run build`                        | Pass — 16 modules, ~68 kB gzip JS                          |
| Lint                            | `npm run lint`                         | Pass — 0 warnings, 0 errors                                |
| Formatting                      | `npm run format:check`                 | Pass — all files formatted                                 |
| Unit and component tests        | `npm run test`                         | Pass — 2 files, 3 tests (home page, root route, 404 route) |
| End-to-end                      | `npm run test:e2e`                     | Pass — 2 Chromium tests (home page, unknown path)          |
| Dev server                      | Playwright `webServer` (`npm run dev`) | Started and served both routes                             |

The design tokens were also verified in the compiled stylesheet: `--bloom-canvas`,
`--color-canvas` utilities and the self-hosted Figtree woff2 assets are present in
`dist/`.

### Known issues

- The repository's first scaffold commit also added the previously untracked
  `.agents/skills/` and `skills-lock.json` because they were included with the
  scaffold. Their contents are unmodified. Future commits stay scoped to their change.
- No CI pipeline or hosting configuration exists yet; both are outside Phase 0 scope.
- Playwright browsers are installed on this machine only.
- The `dist/` production bundle is not deployed and the SPA history fallback is not
  configured on a host yet.

### Next approved task

Phase 1 — design foundation (application shell, navigation, reusable UI components,
responsive layouts, primary pages). Awaiting approval.
