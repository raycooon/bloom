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

| Token             | Hex                   | Role                                             |
| ----------------- | --------------------- | ------------------------------------------------ |
| `canvas`          | `#F8F8F5`             | Primary page background                          |
| `canvas-sunken`   | `#F0F1EA`             | Secondary background, inset wells, inactive tabs |
| `surface`         | `#FFFFFF`             | Cards, panels, dialogs                           |
| `ink`             | `#252824`             | Primary text and icons                           |
| `ink-muted`       | `#858A82`             | Secondary text at 18px or larger, metadata icons |
| `ink-subtle`      | `#62665E`             | Accessible secondary text below 18px             |
| `accent`          | `#A7C7A1`             | Primary action fill, active navigation, progress |
| `accent-strong`   | `#7FA478`             | Accent icon fills, progress bars                 |
| `accent-ink`      | `#40603B`             | Accessible accent text and focus indicators      |
| `accent-soft`     | `#D9E8D2`             | Accent-tinted backgrounds, selected states       |
| `warm`            | `#E9CFA8`             | Streak and reward highlights                     |
| `lavender`        | `#D7B9D8`             | League and achievement notes                     |
| `line`            | `#EAECE7`             | Borders, dividers, separators                    |
| `heat-0`–`heat-5` | `#EEF0EA` → `#7FA478` | Six-step sage ramp for activity intensity        |

Rules:

- Never hard-code hex values in components. Use the Tailwind token classes.
- `ink-muted` (#858A82) does not meet WCAG AA for body text on `canvas`
  (3.1:1). Use it for large secondary text and icons; use `ink-subtle` (#62665E,
  5.5:1 on `canvas` and 5.2:1 on `canvas-sunken`) for smaller secondary copy.
- `accent-strong` is an icon and progress fill, not small text. Use `accent-ink`
  (#40603B, 7.1:1 on `surface`) for small accent text and the 2px focus outline.
- Text on `accent` is always `ink` (#252824). Never white on sage.
- Warm sand and lavender are accents for small areas, not full panels.

## Typography

- **Family:** Figtree (variable), self-hosted. A single humanist-geometric sans with
  friendly terminals, strong numerals for timers, and a wide weight range. System
  sans fallback: `ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif`.
- **Weights:** 400 body, 500 controls and labels, 600 headings and numbers, 700 only
  for the timer's largest reading.
- **Scale:** 11 / 12 / 14 / 16 / 18 / 20 / 24 / 30 / 36 / 48px. Body copy is
  14–16px, page titles are 24px on mobile and 30px on desktop. Line height 1.5 for
  body, 1.2 for headings. `text-balance` on page and hero titles.
- **Numerals:** tabular figures for timers, XP counters, and leaderboard scores.
- **Measure:** body text max ~70ch. Avoid all-caps labels; use sentence case.

## Spacing and shape

- 4px base spacing scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64.
- Page gutters: 16px mobile, 24px tablet, 32px desktop.
- Layout: compact left sidebar (240px) on desktop, sticky mobile header and bottom
  tab bar below 1024px, content column capped near 1120px with generous whitespace.
  Layouts are verified at 320, 375, 768 and 1440px without horizontal page overflow.
- Radii: cards and panels 16px, inputs and buttons 10px, avatars 12px, pills and
  status chips fully rounded.
- Shadows: two levels only. Borders do most of the work; `soft` is reserved for the
  active tab and `float` for dialogs, menus and other floating panels.
- No gradients as decoration. A single subtle wash behind the focus timer is allowed.

## Components

- **Buttons:** three variants — primary (sage fill, ink text), secondary (surface fill,
  `line` border), quiet (transparent, ink text). Heights 36 / 40 / 48px on desktop,
  minimum 44px on mobile. Visible focus outline in `accent-ink` with a 2px offset.
- **Cards:** white surface, 1px `line` border, 16px radius, restrained shadow. One
  primary idea per card. Never nest cards.
- **Inputs:** surface fill, `line` border, 10px radius, label above the field. Error
  text sits under the field in a dark warm red (`#9B4A3F`), never only as a border
  colour.
- **Navigation:** active item uses `accent-soft` background with `ink` text, an
  `accent-ink` icon and a small sage indicator. Icons are Lucide, 20px, 1.75 stroke.
  Desktop settings sit in a secondary landmark; the preview identity opens an account
  dropdown. Mobile navigation is a five-item bottom tab bar.
- **Tabs:** segmented control on `canvas-sunken` with a white active surface, roving
  tabindex and arrow/Home/End keys. Tab strips wrap rather than clip at narrow widths.
- **Overlays:** modal is a native `<dialog>` with labelled title and description,
  contained focus, Escape close and backdrop dismissal. Dropdown menus support
  click-away, Escape, arrow-key focus and returning focus to the trigger. Tooltips
  are triggered by real buttons with matching accessible names.
- **Heatmap:** Monday-start weeks, five intensity levels plus empty, 16px cells with
  8px gaps (24px target spacing), hover/focus day detail and arrow-key navigation.
  Phones show the most recent ten weeks to keep the grid readable.
- **Empty states:** one line of plain explanation, one optional action, and a small
  icon where appropriate. Never a blank panel.
- **Tabs, menus and tooltips:** see the component notes above; all three are keyboard
  operable and wrap or reposition rather than clip on narrow screens.
- **Loading states:** skeletons shaped like the eventual content for cards and lists;
  the timer uses its own placeholder digits, never a spinner over the whole page.

## Brand mark and favicon

- The browser mark is the same 16×16 pixel sprout geometry as the in-app
  `BloomMark`: a sage rounded square (`accent-soft`), a pixel stem and leaves
  (`accent-strong`) and a warm centre (`warm`). The wordmark is excluded.
- `public/favicon.svg` is the vector source. `public/favicon.ico` contains 16, 32 and
  48px PNG entries; `favicon-16x16.png`, `favicon-32x32.png` and
  `apple-touch-icon.png` (180px) are rendered at their native sizes rather than
  downscaled. Small assets use flat colour and no filters, blur or shading.
- The 180px Apple asset is full-bleed green because iOS applies its own rounded mask;
  transparent corners would leave dark wedges inside that mask.
- Icon references carry a version query so a previously cached purple favicon is not
  reused after the branding update.

## Motion

- Durations 120–220ms, ease-out for entrances and ease-in for exits. No bounce except
  the session-complete reward.
- The focus session completion is the one orchestrated moment: the timer settles, XP
  counts up, and a small character celebration plays — under 1.2s total.
- Respect `prefers-reduced-motion`: replace transforms with opacity changes and stop
  reward animations.

## Theme architecture

Light is the primary and only enabled theme. Every component colour comes from the
`--bloom-*` tokens bridged through Tailwind, so a future dark theme can override the
token block without touching components. `color-scheme: light` is set on `:root`, and
Settings marks dark mode as prepared rather than pretending a switch exists.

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
- **Phase 1 preview:** a single 32×32 canvas sprite with palette swaps and three hair
  silhouettes establishes the customisation screen. It is labelled "Preview sprite"
  and is not the layered compositor; saving, unlocks and final art arrive in Phase 4.
- **Asset paths:** `public/assets/avatars/{base,skin,hair,faces,clothing,accessories,backgrounds,animations}/`
  with kebab-case filenames and a typed registry in `src/features/avatar/`.
- **Locked cosmetics** are shown in the grid desaturated with a clear unlock
  requirement. They are never hidden, so progression has a visible goal.

## Accessibility

- WCAG 2.2 AA contrast for text and essential icons. Secondary text is verified on
  both `canvas` and `canvas-sunken`; focus indicators use `accent-ink`.
- Every control reachable and operable by keyboard with a visible focus indicator.
  A skip link moves focus to the `main` landmark; tabs, heatmap days, dropdown menus,
  the modal and the mobile navigation all have keyboard paths.
- Semantic landmarks, one `h1` per page, labelled form fields, `aria-live` for timer
  state changes and saved-session results.
- Colour is never the only carrier of meaning: streaks, ranks and states always have
  text or icon reinforcement.
- Minimum 44×44px touch targets on mobile; no hover-only actions.
