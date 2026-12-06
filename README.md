# Bloom

A social study tracker that makes focused work feel like a shared, rewarding habit.
Bloom combines a distraction-free focus timer, XP and levels, a customizable
pixel-art avatar, friends, weekly leagues and a productivity heatmap — with a calm,
warm interface and no attention-hungry mechanics.

## Status

Phase 1 — design foundation (complete, awaiting review). The responsive shell,
primary pages and reusable component library are implemented with clearly marked
preview fixtures. Authentication, Supabase, the focus timer, the avatar engine and
real social operations are not implemented yet. See
[`DEVELOPMENT_LOG.md`](DEVELOPMENT_LOG.md) for the current state.

## Stack

| Layer                  | Choice                                                              |
| ---------------------- | ------------------------------------------------------------------- |
| UI                     | React 19, TypeScript (strict), Vite                                 |
| Styling                | Tailwind CSS v4, design tokens in CSS variables                     |
| Routing                | React Router                                                        |
| Client state           | Zustand (phase 2+)                                                  |
| Server state           | TanStack Query (phase 2+)                                           |
| Motion and icons       | CSS transitions (Framer Motion when a phase needs it), Lucide React |
| Avatar                 | HTML Canvas preview sprite; layered pixel-art assets in Phase 4     |
| Backend                | Supabase (PostgreSQL, Auth, Realtime, Storage, Edge Functions)      |
| Validation             | Zod                                                                 |
| Linting and formatting | Oxlint, Prettier                                                    |
| Tests                  | Vitest, React Testing Library, Playwright                           |

## Screens in this phase

| Route          | Screen        | Current data                                       |
| -------------- | ------------- | -------------------------------------------------- |
| `/`            | Dashboard     | Preview fixtures, clearly marked                   |
| `/leaderboard` | Leaderboard   | Preview league, podium and rankings                |
| `/friends`     | Friends       | Preview friends, local search, honest empty states |
| `/avatar`      | Avatar studio | Temporary 32×32 canvas preview sprite              |
| `/profile`     | Profile       | Preview identity, stats, achievements and sessions |
| `/settings`    | Settings      | Appearance, notification and account placeholders  |

Every fixture-backed screen renders a "Preview data" or "Preview sprite" marker.
No page performs writes, authentication, timing or server-side ranking calculations
yet.

## Requirements

- Node.js 20.19+ or 22.12+
- npm 10+
- Git

## Setup

```bash
git clone https://github.com/raycooon/bloom.git
cd bloom
npm install
npm run dev
```

The dev server prints its local URL (default `http://localhost:5173`).

## Environment configuration

Copy `.env.example` to `.env.local` when the example file exists (added in Phase 2
with Supabase). Only `VITE_`-prefixed variables are exposed to the browser, and they
are public by definition. Never put the Supabase service role key, database password
or any private credential in a `VITE_` variable or in the repository.

| Variable   | Purpose                                                                |
| ---------- | ---------------------------------------------------------------------- |
| _None yet_ | Environment configuration is introduced with authentication in Phase 2 |

## Scripts

| Command                | Description                         |
| ---------------------- | ----------------------------------- |
| `npm run dev`          | Start the Vite dev server           |
| `npm run build`        | Type-check and build for production |
| `npm run preview`      | Serve the production build locally  |
| `npm run lint`         | Run Oxlint                          |
| `npm run format`       | Format the repository with Prettier |
| `npm run format:check` | Verify formatting without writing   |
| `npm run typecheck`    | Run TypeScript without emitting     |
| `npm run test`         | Run unit and component tests once   |
| `npm run test:watch`   | Run Vitest in watch mode            |
| `npm run test:e2e`     | Run Playwright end-to-end tests     |

## Project structure

```text
.
├── public/                 # Static assets; avatar art will live in assets/avatars/
├── src/
│   ├── app/                # Application root, router, route definitions
│   ├── components/
│   │   ├── layout/         # Application shell and navigation (Phase 1)
│   │   └── ui/             # Reusable primitives (Phase 1)
│   ├── features/           # Feature modules, one folder per product area
│   ├── fixtures/           # Isolated Phase 1 preview data, not production data
│   ├── lib/                # Cross-feature services and utilities
│   ├── styles/             # Design tokens and global styles
│   ├── test/               # Test setup and helpers
│   └── main.tsx            # Browser entry point
├── e2e/                    # Playwright scenarios
├── AGENTS.md               # Coding conventions and architecture rules
├── PRODUCT.md              # Product vision, scope and principles
├── design.md               # Design system and avatar art direction
└── DEVELOPMENT_LOG.md      # Phase status, decisions and known issues
```

## Documentation

Read [`PRODUCT.md`](PRODUCT.md) for what Bloom is and is not,
[`design.md`](design.md) before writing UI, and [`AGENTS.md`](AGENTS.md) for
architecture and contribution rules.

## Development workflow

Work proceeds in phases. Each phase is reviewed before the next one begins. Changes
are committed as small, conventional commits and pushed to `origin`; see `AGENTS.md`
for the full workflow.

## Licence

All rights reserved. Original artwork and assets are not to be redistributed without
permission.
