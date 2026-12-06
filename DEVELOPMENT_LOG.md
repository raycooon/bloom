# DEVELOPMENT_LOG.md

Current phase: **Phase 1 — Design foundation** (complete; Phase 2 awaiting approval)

## Phase 1 — Design foundation

Completed 7 December 2026. Final Phase 1 verification passed: the complete test suite
and favicon checks are recorded below. Light theme only. No authentication, Supabase
integration, focus timer, XP calculation, avatar engine, friend operations or database
calls were implemented.

### Scope

The visual identity and application shell: desktop sidebar, mobile header and bottom
tab bar, six responsive screens, a reusable UI component library, a temporary pixel
avatar preview, isolated preview fixtures, theme preparation and accessibility work.

### Pages delivered

- **Home** (`/`): time-of-day greeting, avatar and level/XP progress, dominant focus
  hero with timer preview and explanatory modal, four daily statistics, activity
  heatmap, friends preview and weekly league preview.
- **Leaderboard** (`/leaderboard`): weekly/daily/friends tabs, Gold league summary,
  competition period, current rank, top-three podium and full ranking with movement.
- **Friends** (`/friends`): local search over preview friends, Friends/Requests/
  Suggested tabs, streak indicators, honest request empty state, suggested friends
  without dead actions and a recent-activity sidebar.
- **Avatar studio** (`/avatar`): large live preview, ten starting presets, skin/hair/
  clothing/background palettes, selected states, reset, and a locked-accessories empty
  state.
- **Profile** (`/profile`): identity, joined date, level progress, four lifetime
  statistics, unlocked/locked achievements and recent sessions.
- **Settings** (`/settings`): light theme marked active, dark mode marked prepared,
  notification and account empty states that state what is not connected.
- **404**: accessible not-found screen inside the shell.

### Reusable components

Buttons (three variants, three sizes), Badge, Card/CardHeader/CardContent, PageHeader,
PreviewDataBadge, ProgressBar, StatCard, EmptyState, TextField, Tabs with roving focus,
Dropdown menu, Tooltip, native-dialog Modal, navigation items, Brand mark, PixelAvatar,
ActivityHeatmap, RankingRow, RankMovement, Podium, ActivityFeed and AchievementCard.

### Design decisions

- **Identity:** quiet paper surfaces and warm neutral structure, with sage as the one
  living accent and lavender/warm sand reserved for leagues, streaks and rewards. A
  pixel flower mark and 32×32 character sprites supply the cozy RPG personality
  without decorating every card.
- **One loud action:** the home focus hero is the visually dominant element. It opens a
  modal that plainly says the timer is not connected yet, rather than pretending to
  start a session.
- **Fixtures are quarantined:** every sample value lives in
  `src/fixtures/preview-data.ts`. Fixture-backed screens carry a "Preview data" marker;
  the avatar carries "Preview sprite". No fixture is written to storage, and no button
  implies a backend operation.
- **No fake writes:** friend suggestions have no request buttons, requests show an empty
  state, avatar changes are not saved and settings has no non-functional toggles.
- **Avatar preview:** a single canvas sprite with palette swaps and three hair
  silhouettes establishes the customisation screen. It is explicitly temporary; the
  layered PNG compositor, inventory and saving belong to Phase 4.
- **Heatmap:** Monday-start weeks, six-level sage ramp, day detail on hover/focus and
  arrow-key navigation. Phones show the most recent ten weeks; cells are 16px with an
  8px gap so the 24px target spacing rule is respected.
- **Theme architecture:** all UI colours come from `--bloom-*` tokens bridged into
  Tailwind. Light is the only enabled theme; a future dark block can override tokens
  without touching components.
- **No new state libraries yet:** pages use local React state for tabs, search, modal
  and avatar preview. Zustand, TanStack Query, Framer Motion, Supabase and Zod remain
  deferred until they have a real job. Motion is CSS-only and respects reduced motion.
- **Dependencies:** the only runtime addition is `lucide-react`. No icon, date or state
  utility library was added beyond what the phase needed.
- **Accessibility tokens:** `ink-subtle` was darkened from `#6B7068` to `#62665E` so
  secondary text passes AA on both canvas and sunken surfaces. `accent-ink` (`#40603B`)
  was added for small accent text and a 3:1+ focus outline; `accent-strong` is now
  reserved for icon and progress fills.
- **No placeholder pages:** Settings is intentionally honest rather than a bundle of
  dead controls. Its appearance rows are static status, not switches.
- **Browser mark:** the favicon now uses the same 16×16 pixel sprout geometry and
  palette as the in-app `BloomMark`, without the wordmark. The SVG is the source;
  `favicon.ico` bundles 16/32/48px PNG entries, with separate 16/32px PNGs and a
  180px Apple touch icon. The Apple asset is full-bleed green so iOS can apply its own
  rounded mask without transparent corners. Versioned icon references avoid reusing a
  cached purple favicon. No web app manifest exists in this phase, so there was no
  manifest icon list to update.

### Notable review fixes

- Contained tooltip bubbles that expanded the 320px page.
- Made the Friends grid shrink around its tab strip at 320px.
- Replaced clipped tab strips and the avatar category rail with wrapping/grid layouts.
- Gave narrow leaderboard rows stacked XP and two-line podium names.
- Trimmed friend metadata to keep weekly focus time readable.
- Fit the mobile heatmap to ten weeks and protected keyboard focus from hidden days.
- Moved skip-link focus onto `main` and changed tooltip triggers from focusable spans to
  real buttons.
- Named the secondary settings landmark and exposed the preview account menu via the
  reusable Dropdown.
- Added the bottom safe-area inset to the content padding, keeping the final card's
  breathing room on devices with a home indicator.
- Added mobile scroll padding for the fixed tab bar so focused links and the last item
  in a list cannot scroll underneath it.
- Compacted the wrapped preview/level row on narrow Home screens so Start focus clears
  the tab bar even at 320×568, while preserving the larger-screen header.
- Confirmed the navigation overlap seen in full-page Playwright captures is a capture
  artefact: fixed elements are painted at the initial viewport position in a stitched
  full-page image. Live viewport scrolling shows no overlap at 320, 375 or 768px.

### Accessibility and responsive review

- All six pages were reviewed at **320, 375, 768 and 1440px**. None produces horizontal
  page overflow; the sidebar and mobile tab bar switch at 1024px as intended.
- Mobile bottom navigation verified at 320, 375 and 768px: 56px-tall items in a
  57px-tall bar, with the final content roughly 55px above it. At 320×568 the Start
  focus button now clears the bar. Every focusable control was focused through a real
  browser pass without landing under the bar.
- The 320px preview files are genuinely 320px wide (for example `home-320.png` is
  320×2724). The apparent narrowness comes from full-page images being scaled in the
  viewer, not from a smaller browser viewport.
- Safe-area handling uses `viewport-fit=cover`, `env(safe-area-inset-top)` on the mobile
  header, `env(safe-area-inset-bottom)` on the nav, and the same bottom inset added to
  main padding and scroll padding. Headless Chromium reports a 0px inset, so the
  formula is verified by inspection rather than a simulated notch.
- Keyboard paths verified in Chromium: skip link to main, tab arrow/Home/End handling,
  heatmap arrow navigation, dropdown open/arrow/Escape with focus return, modal focus
  containment, Escape close and focus restoration to Start focus.
- Semantic/label audit across routes: one `h1` per page, labelled search input, no
  duplicate ids, no unnamed visible controls, no unlabelled canvases, ordered headings.
- Empty states reviewed for no search results, no friend requests and locked
  accessories; the leaderboard and heatmap also have zero-data paths.
- Loading and error states are intentionally absent: there is no asynchronous data or
  write path in this phase. They will be defined with the first real query/mutation.
- Full-page previews were captured locally in `test-results/previews/` (gitignored) at
  desktop, tablet and mobile widths for visual inspection.

### Important files

- `src/components/layout/`: `AppShell`, `Sidebar`, `MobileHeader`, `MobileNav`,
  `NavItem`, `Brand`, shared navigation definition.
- `src/components/ui/`: primitives listed above, including `PixelAvatar`.
- `src/features/*/pages/`: Home, Leaderboard, Friends, Avatar, Profile, Settings.
- `src/features/analytics/`: heatmap aggregation and `ActivityHeatmap`.
- `src/features/avatar/`: avatar types and customisation screen.
- `src/features/{leaderboard,friends,profile}/`: domain types, rows, podium,
  achievements and activity feed.
- `src/fixtures/preview-data.ts`: all clearly marked sample data and avatar presets.
- `src/lib/`: dates, duration formatting, class names, canvas sprite renderer.
- `src/styles/tokens.css`, `src/styles/index.css`: colour, shape, motion and theme
  bridge.
- `public/favicon.svg`, `favicon.ico`, `favicon-16x16.png`, `favicon-32x32.png`,
  `apple-touch-icon.png`: the browser and home-screen mark.
- `src/app/router.tsx`, `src/app/routes.ts`: nested shell routes and typed paths.

### Tests performed

| Check                           | Command                        | Result                                                                                                                   |
| ------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| Lint                            | `npm run lint`                 | Pass — 0 warnings, 0 errors across 67 files                                                                              |
| Production build and type-check | `npm run build`                | Pass — JS 386.07 kB (119.23 kB gzip), CSS 36.45 kB (7.79 kB gzip)                                                        |
| Unit and component tests        | `npm run test`                 | Pass — 9 files, 24 tests                                                                                                 |
| End-to-end                      | `npm run test:e2e`             | Pass — 9 Chromium tests                                                                                                  |
| Formatting                      | `npm run format:check`         | Pass — all matched files formatted                                                                                       |
| Responsive review               | Playwright at 320/375/768/1440 | Pass — all six pages, no horizontal page overflow                                                                        |
| Visual review                   | Local screenshots              | Reviewed desktop, tablet and mobile previews; issues listed above fixed                                                  |
| Favicon verification            | Chromium and HTTP asset checks | Pass — all five references resolve; ICO is 16/32/48, PNGs are 16/32/180; three-colour palette and no purple asset remain |

Type checking is part of `npm run build` (`tsc -b`). Playwright runs Chromium against
the Vite dev server. Fresh clones need `npx playwright install chromium` first.

### Phase 1 commits

```text
166bfa4 chore: add lucide icon library
7f6c9e9 feat: add core ui primitives
10ad0fd feat: add accessible form and overlay primitives
9094477 feat: add preview pixel avatar renderer
96562bc feat: add isolated preview fixtures
d8b8acc style: add heatmap intensity tokens
1ae9bde feat: add activity heatmap
fe79dbc feat: build application shell and navigation
fa92845 feat: build home dashboard
e0bbbff feat: build leaderboard page
abf7e0f feat: build friends page
50d9fc0 feat: build avatar studio page
7f8f811 feat: build profile page
1cb287f feat: build settings page
0a6a9fc fix: strengthen contrast, focus rings and mobile chrome
5a1211b fix: enlarge heatmap touch targets
27dcfb7 feat: add sidebar account menu
858fdfb fix: keep tooltips inside narrow viewports
587ce76 fix: label the secondary navigation landmark
f64de1e fix: let the friends grid shrink at 320px
b9ea3f9 test: cover phase 1 behaviour and responsive shell
c0136fe test: verify layouts at every target breakpoint
a103570 fix: wrap tab strips on narrow screens
312db06 fix: show all avatar categories on mobile
06c49a9 fix: move focus to main when skipping content
e9ddaa0 fix: expose tooltip triggers as buttons
47fdb3a test: verify keyboard and empty-state flows
4a91c19 fix: fit the heatmap preview on phones
062af74 fix: trim friend metadata on narrow screens
e4dc623 fix: give narrow ranking rows more room
bd09fba fix: shorten same-month week ranges
e6ef97c style: tighten the home league preview copy
27c2acd fix: preserve mobile clearance with safe-area padding
bb5da93 fix: keep focused controls above the mobile navigation
e8b390c fix: keep the home focus action visible on short phones
9fd9739 feat: replace the favicon with the Bloom sprout
```

Documentation commits for this report follow the code commits. All commits in this
phase were pushed to `origin/main`; no force-push or history rewrite was used.

### Known issues and limitations

- All dashboard, leaderboard, friend, profile and achievement data is preview fixture
  data. It must be removed or replaced before production.
- The avatar is a temporary canvas sprite. No layered art, saving, inventory or unlock
  rules exist yet.
- Start focus only opens an explanatory modal. There is no timer engine.
- Friend search filters fixtures locally. Requests and suggestions have no operations.
- Leaderboard sorting runs in the browser over fixtures; there is no league service or
  persistence.
- Tabs and search state are not reflected in the URL yet. This is a deliberate follow-up
  when these screens receive real query state.
- No loading or error states exist because no request is made in this phase.
- Dark mode is architecturally prepared but not switchable.
- No CI, hosting or SPA history fallback is configured. Playwright browsers are local to
  this machine. Build output is not deployed.
- Git reports LF-to-CRLF warnings on Windows commits; contents are unaffected. No
  `.gitattributes` normalisation file exists.
- The app bundle is not route-split yet; revisit when authenticated routes and code-heavy
  features arrive.

### Next approved task

Phase 2 — authentication and Supabase integration. Awaiting explicit approval; no
Phase 2 work has started.

## Phase 0 — Project foundation (complete)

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

### Follow-on

Phase 1 was subsequently approved, completed and documented at the top of this file.
