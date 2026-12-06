# DEVELOPMENT_LOG.md

Current phase: **Phase 0 — Project foundation** (in progress)

## Phase 0 — Project foundation

### Scope

Repository and Git setup against `https://github.com/raycooon/bloom.git`, project
documentation, React + Vite + TypeScript scaffold, Tailwind and design tokens,
routing configuration, linting and formatting, test infrastructure, and a verified
development server. No productivity, social or avatar features.

### Environment inspected

- Working directory contained only `.agents/skills/` (five installed skills) and
  `skills-lock.json`. Both are preserved untouched.
- No Git repository existed. Git user is `raycooon <syedrainy07@gmail.com>`;
  Git Credential Manager is configured and authenticated for GitHub.
- `gh` CLI is not installed; Git over HTTPS is used instead.
- Remote repository is public and empty (no branches), so no remote work needed
  reconciling. `main` was created as the initial branch, tracking `origin/main`.
- Node.js v24.20.0, npm 11.19.0, Git 2.47.1.

### Decisions

- **Feature-based architecture** with shared primitives in `src/components/ui` and
  application chrome in `src/components/layout`. Route paths centralised in
  `src/app/routes.ts`.
- **Tailwind CSS v4** through `@tailwindcss/vite`, with design tokens as CSS custom
  properties and a Tailwind `@theme` bridge. Avoids a JavaScript config file and
  keeps tokens usable outside React.
- **Dependencies introduced only when a phase needs them.** This phase adds routing,
  the font, and tooling. Zustand, TanStack Query, Framer Motion, Supabase and Zod
  arrive with the phases that use them.
- **Font:** Figtree variable, self-hosted, as the single sans-serif family. Chosen for
  friendly terminals and legible numerals in timers; avoids the default Inter look.
- **Accessibility adjustment to the palette:** `ink-muted` (#858A82) fails AA for body
  text, so `ink-subtle` (#6B7068, 4.8:1 on canvas) is the token for secondary copy and
  `ink-muted` is reserved for large text and icons. Documented in `design.md`.
- **Placeholder pages are not used.** Phase 0 wires only the home route and a 404;
  planned paths are declared as constants for Phase 1 to build on.

### Tasks

- [x] Inspect directory, skills and existing configuration
- [x] Initialize Git, connect `origin`, verify remote and push access
- [x] Add baseline `.gitignore`
- [x] Write `README.md`, `AGENTS.md`, `PRODUCT.md`, `design.md`
- [ ] Scaffold React + Vite + TypeScript
- [ ] Configure Tailwind and Bloom design tokens
- [ ] Configure ESLint and Prettier
- [ ] Configure routing
- [ ] Configure Vitest, React Testing Library and Playwright
- [ ] Verify the application builds, lints, tests and runs

### Tests performed

_To be recorded as checks are run._

### Known issues

_None recorded._

### Next approved task

Phase 1 — design foundation (application shell, navigation, reusable UI components,
responsive layouts, primary pages). Awaiting approval.
