# PRODUCT.md

Bloom is a social productivity and study-tracking web application. It makes focused
study feel like a shared, rewarding habit instead of an isolated task: a calm focus
timer, a character that grows with you, and friends working alongside you.

This document defines what Bloom is and what it deliberately is not. It is the
reference for feature scope. Implementation details live in `design.md` and
`AGENTS.md`.

## The problem

Study tools optimise for either quiet focus or social motivation. Focus apps feel
solitary after a few weeks. Competitive apps reward streaks and points rather than
real work, and they make people feel behind. Bloom sits between the two: the timer
is the product, the avatar and the social layer are the reason to come back.

## The core loop

1. Open Bloom, see today's progress and one clear action: start focusing.
2. Pick a duration and a subject, run a focus session.
3. Finish it, receive XP, and see the streak and level move.
4. Spend progression on avatar cosmetics.
5. See friends and weekly league standings.
6. Come back tomorrow to keep the streak alive.

The loop must work for a person with zero friends. Social features are additive,
never a prerequisite.

## Product principles

- **Consistency over competition.** Rewards recognise real focus, not hours spent
  with a timer open. Streaks are encouragement, not a debt.
- **The timer is the centre.** Every screen keeps the path back to focusing short.
- **Free essentials.** Core focus tracking, statistics, streaks and avatars are free.
  There is no pay-to-win and no monetisation in the current scope.
- **Honest data.** No fake sessions, no inflated productivity, no decorative demo
  numbers in production screens.
- **Private by default.** Session descriptions and productivity detail are visible
  only to the user unless they opt in. Events shared with friends carry minimal,
  consented information.
- **Calm interface.** Warm, quiet, a little playful. No guilt-driven notifications,
  no red badges demanding attention, no dark patterns.
- **Character, not competition.** The avatar reflects effort over time. Cosmetics are
  earned through progression, never purchased.

## Users and jobs

| Person                    | Job to be done                                              |
| ------------------------- | ----------------------------------------------------------- |
| Student who studies alone | Keep a daily habit and see progress over months             |
| Student in a friend group | Feel accountable and encouraged without leaderboard anxiety |
| Habit builder             | Track focus time accurately across subjects and weeks       |

## Feature scope (current)

Delivered through the phases in `README.md`:

- **Accounts:** email registration, login, logout, password recovery, session
  persistence, protected routes, editable profile, unique username, privacy settings.
- **Focus:** configurable timer with pause, resume, subject and description,
  persisted active session, duplicate-submission protection, server-validated
  completion, completion summary.
- **Progression:** XP per valid focus minute, levels, streaks, achievements,
  cosmetic unlocks, permanent inventory.
- **Avatar:** layered 32×32 pixel-art avatar, ten starting presets, live
  customisation, equippable earned cosmetics.
- **Social:** user search, friend requests and friendship management, friends'
  public profiles, consented activity feed, realtime updates.
- **Leaderboard:** daily, weekly and friends standings, rank movement, current-user
  highlight, league architecture with weekly promotion and demotion.
- **Analytics:** GitHub-style yearly heatmap, focus statistics, trend charts,
  date-range filters, timezone-aware aggregation.
- **Notifications:** in-app notification centre and preferences; browser
  notifications only after explicit permission.

## Out of scope

- Native mobile apps, React Native, app store distribution.
- Payments, subscriptions, advertising, or any monetisation.
- Virtual study rooms and furniture (architecture may anticipate them; they are not
  built until the core product is approved).
- Public profiles beyond consented social information.
- Gamification that rewards inactivity or timer inflation.

## Experience standards

Every screen must define loading, empty, error and success states. Interactive
controls need hover and visible keyboard focus states. Layouts work from a 320px
mobile viewport to a wide desktop without horizontal scrolling. Content is
semantic HTML with labelled controls. Motion is subtle and respects
`prefers-reduced-motion`.

Copy follows the interface's voice, not a person's: plain language, sentence case,
active verbs, and errors that say what happened and what to do next. Empty states
invite the next action instead of apologising.

## Success criteria for the first release

- A new user can register, customise an avatar, complete a focus session, and see
  their XP, streak and statistics update without guidance.
- A returning user can start a session in one action from the home dashboard.
- Session data survives refresh, disconnects and clock changes, and invalid sessions
  cannot be fabricated.
- A user with friends can send, receive and manage requests and see consented
  activity.
- Leaderboards show server-calculated XP and the user's own position clearly.
