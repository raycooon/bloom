# design.md

Bloom's visual identity: a quiet, warm study desk with a small pixel-art character
sitting on it. Minimal productivity software on the surface, cozy RPG underneath.
The interface should feel calm and legible for hours of use, with small moments of
character rather than decoration on every card.

## Principles

1. **Quiet surfaces, one living accent.** Most of the screen is paper-white and warm
   neutral. The sage green accent marks the primary action and progress; lavender and
   warm sand appear only as small supporting notes.
2. **Focus is the loudest element.** The primary action on every screen is obvious,
   and there is only one of it.
3. **Pixels are a feature, not a filter.** Pixel art is crisp, nearest-neighbour
   scaled, and confined to avatars and earned rewards. Interface chrome is smooth and
   modern so the character stands out.
4. **Structure encodes meaning.** Borders, dividers and grouping show real
   relationships. No decorative boxes, no numbered markers unless the content is a
   sequence.
5. **Motion answers actions.** Short, purposeful transitions on state changes.
   Nothing loops or demands attention.

## Colour tokens

Defined as CSS custom properties in `src/styles/tokens.css` and exposed to Tailwind
through `@theme` in `src/styles/index.css`.

| Token           | Hex       | Role                                             |
| --------------- | --------- | ------------------------------------------------ |
| `canvas`        | `#F8F8F5` | Primary page background                          |
| `canvas-sunken` | `#F0F1EA` | Secondary background, inset wells, inactive tabs |
| `surface`       | `#FFFFFF` | Cards, panels, dialogs                           |
| `ink`           | `#252824` | Primary text and icons                           |
| `ink-muted`     | `#858A82` | Secondary text at 18px or larger, metadata icons |
| `ink-subtle`    | `#6B7068` | Accessible secondary text below 18px             |
| `accent`        | `#A7C7A1` | Primary action fill, active navigation, progress |
| `accent-strong` | `#7FA478` | Accent text and icons on light surfaces          |
| `accent-soft`   | `#D9E8D2` | Accent-tinted backgrounds, selected states       |
| `warm`          | `#E9CFA8` | Streak and reward highlights                     |
| `lavender`      | `#D7B9D8` | League and achievement notes                     |
| `line`          | `#EAECE7` | Borders, dividers, separators                    |

Rules:

- Never hard-code hex values in components. Use the Tailwind token classes.
- `ink-muted` (#858A82) does not meet WCAG AA for body text on `canvas`
  (3.1:1). Use it for large secondary text and icons; use `ink-subtle` (#6B7068,
  4.8:1) for smaller secondary copy.
- Text on `accent` is always `ink` (#252824). Never white on sage.
- Warm sand and lavender are accents for small areas, not full panels.

## Typography

- **Family:** Figtree (variable), self-hosted. A single humanist-geometric sans with
  friendly terminals, strong numerals for timers, and a wide weight range. System
  sans fallback: `ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif`.
- **Weights:** 400 body, 500 controls and labels, 600 headings and numbers, 700 only
  for the timer's largest reading.
- **Scale:** 12 / 13 / 14 / 16 / 18 / 22 / 28 / 36 / 56px. Body copy is 15–16px on
  desktop, 16px on mobile. Line height 1.5 for body, 1.2 for headings.
- **Numerals:** tabular figures for timers, XP counters, and leaderboard scores.
- **Measure:** body text max ~70ch. Avoid all-caps labels; use sentence case.

## Spacing and shape

- 4px base spacing scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64.
- Page gutters: 16px mobile, 24px tablet, 32px desktop.
- Layout: compact left sidebar (240px) on desktop, bottom tab bar on mobile, content
  column capped near 1120px with generous whitespace.
- Radii: cards and panels 16px, inputs and buttons 10px, avatars 12px, pills and
  status chips fully rounded.
- Shadows: two levels only. `sm` for resting cards (a soft warm-gray shadow), `md`
  for dialogs and floating panels. Borders do most of the work.
- No gradients as decoration. A single subtle wash behind the focus timer is allowed.

## Components

- **Buttons:** three variants — primary (sage fill, ink text), secondary (surface fill,
  `line` border), quiet (transparent, ink text). Heights 36 / 40 / 44px, minimum
  44×44px touch target on mobile. Visible focus ring in `accent-strong` with a 2px
  offset.
- **Cards:** white surface, 1px `line` border, 16px radius, restrained shadow. One
  primary idea per card. Never nest cards.
- **Inputs:** surface fill, `line` border, 10px radius, label above the field. Error
  text sits under the field in a dark warm red (`#9B4A3F`), never only as a border
  colour.
- **Navigation:** active item uses `accent-soft` background with `ink` text and a
  small sage indicator. Icons are Lucide, 20px, 1.75 stroke.
- **Empty states:** one line of plain explanation, one action, and a small pixel-art
  motif where appropriate. Never a blank panel.
- **Loading states:** skeletons shaped like the eventual content for cards and lists;
  the timer uses its own placeholder digits, never a spinner over the whole page.

## Motion

- Durations 120–220ms, ease-out for entrances and ease-in for exits. No bounce except
  the session-complete reward.
- The focus session completion is the one orchestrated moment: the timer settles, XP
  counts up, and a small character celebration plays — under 1.2s total.
- Respect `prefers-reduced-motion`: replace transforms with opacity changes and stop
  reward animations.

## Pixel-art avatar direction

- **Logical resolution:** 32×32 pixels, rendered at integer multiples only.
- **Style:** cozy rural-RPG, warm earthy palette, slightly oversized head, simple
  readable silhouettes, 3–4 tone shading per material. Original characters only.
- **Rendering:** layered transparent PNGs composited in order: background, rear
  accessory, body, clothing, facial features, front hair, front accessory, headwear.
  Nearest-neighbour scaling (`image-rendering: pixelated`).
- **Assets:** original 1× art, no anti-aliasing on outer edges, shared alignment grid
  (feet at y=30, eye line at y=13, head width 14px) so any combination composes.
- **Presets:** ten starting configurations (five masculine-presenting, five
  feminine-presenting) with varied skin tones, hair textures, facial features and
  clothing. Presets are starting points, not classes.
- **Asset paths:** `public/assets/avatars/{base,skin,hair,faces,clothing,accessories,backgrounds,animations}/`
  with kebab-case filenames and a typed registry in `src/features/avatar/`.
- **Locked cosmetics** are shown in the grid desaturated with a clear unlock
  requirement. They are never hidden, so progression has a visible goal.

## Accessibility

- WCAG 2.2 AA contrast for text and essential icons.
- Every control reachable and operable by keyboard with a visible focus indicator.
- Semantic landmarks, one `h1` per page, labelled form fields, `aria-live` for timer
  state changes and saved-session results.
- Colour is never the only carrier of meaning: streaks, ranks and states always have
  text or icon reinforcement.
- Minimum 44×44px touch targets on mobile; no hover-only actions.
