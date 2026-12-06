# Database design

Bloom's database runs on Supabase PostgreSQL. This document describes the Phase 2
schema, its access model and the tables future phases will add. Migrations live in
`supabase/migrations/` and are the source of truth; this document explains why they
look the way they do.

The schema is authored but **not yet applied to a hosted project**: no Supabase
credentials were supplied for Phase 2. See "Applying migrations" for the commands and
`DEVELOPMENT_LOG.md` for verification status.

## Entity relationships

```text
auth.users (Supabase Auth)
   │  1
   ├─────────────── 1  profiles          id = auth.users.id
   └─────────────── 1  user_settings     user_id = auth.users.id
```

Both foreign keys use `on delete cascade`, so deleting an auth user removes their
identity and preferences. There is no separate profile id: the auth user id is the
single identity key, which avoids a second source of truth and simplifies RLS.

## Tables

### `public.profiles`

One row per user, created in the same transaction as the auth user.

| Column           | Type          | Null | Default   | Notes                                                |
| ---------------- | ------------- | ---- | --------- | ---------------------------------------------------- |
| `id`             | `uuid`        | no   | —         | PK, FK → `auth.users(id)` on delete cascade          |
| `username`       | `text`        | no   | —         | Lowercase handle, unique case-insensitively          |
| `display_name`   | `text`        | no   | —         | 1–40 characters after trimming                       |
| `avatar_preset`  | `text`        | no   | `'rowan'` | Starting preset id; the Phase 4 renderer reads this  |
| `avatar_config`  | `jsonb`       | no   | `'{}'`    | Reserved layered configuration; must be an object    |
| `current_level`  | `integer`     | no   | `1`       | Cached progression; clients cannot write it          |
| `total_xp`       | `integer`     | no   | `0`       | Cached progression; clients cannot write it          |
| `created_at`     | `timestamptz` | no   | `now()`   | Account creation time, shown on the profile          |
| `updated_at`     | `timestamptz` | no   | `now()`   | Maintained by the `set_updated_at` trigger           |

Constraints:

- `profiles_username_format`: `^[a-z0-9_]{3,20}$` — no case, spaces or lookalike
  separators to compare against.
- `profiles_display_name_length`: 1–40 characters after `btrim`.
- `profiles_avatar_preset_format`: `^[a-z0-9-]{1,32}$`, so unknown preset ids are
  rejected by the app rather than by a hard-coded database list that would need a
  migration for every new cosmetic.
- `profiles_avatar_config_object`: `jsonb_typeof(avatar_config) = 'object'`.
- `profiles_level_range`: `current_level >= 1`.
- `profiles_xp_non_negative`: `total_xp >= 0`.

Index:

- `profiles_username_unique` on `lower(username)` — the uniqueness authority for
  registration and the lookup index for future user search. `is_username_available`
  and the signup trigger both compare with `lower(username)`.

### `public.user_settings`

One row per user, created with the profile.

| Column                     | Type          | Null | Default                          | Notes                                        |
| -------------------------- | ------------- | ---- | -------------------------------- | -------------------------------------------- |
| `user_id`                  | `uuid`        | no   | —                                | PK, FK → `auth.users(id)` on delete cascade  |
| `timezone`                 | `text`        | no   | `'UTC'`                          | IANA name validated by the app (1–64 chars)  |
| `profile_visibility`       | `text`        | no   | `'private'`                      | `private` \| `friends` \| `public`           |
| `show_focus_activity`      | `boolean`     | no   | `false`                          | Opt-in for future friend activity            |
| `notification_preferences` | `jsonb`       | no   | `{"email": false, "inApp": true}` | Object; shape extended in the notifications phase |
| `created_at`               | `timestamptz` | no   | `now()`                          |                                              |
| `updated_at`               | `timestamptz` | no   | `now()`                          | Maintained by `set_updated_at`               |

Constraints:

- `user_settings_visibility_allowed`: the three privacy values above.
- `user_settings_timezone_length`: 1–64 characters. Timezone semantics are validated
  in the app so the database does not need a tzdata-dependent check.
- `user_settings_notifications_object`: `jsonb_typeof(...) = 'object'`.

Private by default is deliberate: a new account shares nothing until its owner
chooses to.

## Functions and triggers

| Object                                              | Kind             | Purpose                                                                                                                                                                                                       |
| --------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `public.set_updated_at()`                           | trigger function | Sets `updated_at = now()` on every update of either table.                                                                                                                                                    |
| `public.handle_new_user()`                          | trigger function | `after insert on auth.users`. Inserts the profile and settings. Validates username format, trims and truncates the display name, defaults progression to level 1 / 0 XP, and derives a unique handle for providers that do not supply one. A failure aborts the whole signup transaction. |
| `public.is_username_available(candidate text)`      | RPC              | Returns a boolean without exposing any profile rows. Invalid formats return `false`; a signed-in caller's own username does not count as taken.                                                                  |

Security details:

- `handle_new_user` is `security definer` because it writes rows before the new user
  has a session, and it needs to read `auth.users`. It sets `search_path = ''` and
  fully qualifies every object. Execute is revoked from `public`, `anon` and
  `authenticated`; only the trigger calls it.
- `is_username_available` is `security definer` for the existence check across all
  profiles. It exposes one bit per candidate, never row data, and is granted to `anon`
  (registration is pre-auth) and `authenticated`.
- `set_updated_at` is an ordinary invoker function and is also revoked from clients.
- Client-supplied metadata is untrusted. The trigger reads only `username` and
  `display_name`; XP, level, id and timestamps are never taken from metadata.

## Row Level Security

RLS is enabled on both tables. Table privileges are revoked from `anon` and
`authenticated`, then re-granted narrowly.

| Role            | `profiles`                                                                 | `user_settings`                                                         |
| --------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `anon`          | No table privilege. `is_username_available` RPC only.                      | No table privilege.                                                     |
| `authenticated` | `select` own row; `update` own row, only `display_name`, `avatar_preset`, `avatar_config`. | `select` own row; `update` own row, only `timezone`, `profile_visibility`, `show_focus_activity`, `notification_preferences`. |
| `service_role`  | Bypasses RLS. Reserved for trusted server work, never shipped to the browser. | Same.                                                                  |

Policies combine `TO authenticated` with an ownership predicate:

- `profiles_select_own`: `using (auth.uid() = id)`
- `profiles_update_own`: `using (auth.uid() = id) with check (auth.uid() = id)`
- `user_settings_select_own`: `using (auth.uid() = user_id)`
- `user_settings_update_own`: `using (auth.uid() = user_id) with check (auth.uid() = user_id)`

There is intentionally no INSERT policy: the auth trigger is the only creator. There
is no DELETE policy: rows are removed by the cascade when the account is deleted.

Progression protection does not depend on the policies. `total_xp` and `current_level`
are omitted from the `update` grant, so a client that sends them receives
`42501 permission denied for table profiles` from Postgres regardless of RLS.
Trusted functions owned by `postgres` can still update those columns in Phase 3.

No public profile projection exists in Phase 2. Other users' rows are not readable at
all, which is stricter than the future privacy rules and means no privacy setting can
leak data before the social phase implements the projection deliberately.

## Future compatibility (not implemented)

These tables are planned, not created. They are listed so Phase 2 decisions do not
block them.

| Table               | Key columns and relationships                                                                                                                                        | Indexes / notes                                                                                                          |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `focus_sessions`    | `id`, `user_id → auth.users`, `subject`, `description`, `planned_minutes`, `actual_seconds`, `status`, `started_at`, `completed_at`, `created_at`                    | `(user_id, started_at desc)` for history and heatmaps; partial index on active sessions per user.                        |
| `xp_transactions`   | `id`, `user_id`, `session_id → focus_sessions`, `amount`, `reason`, `created_at`                                                                                      | `(user_id, created_at desc)` and `(created_at)` for weekly leagues. Ledger is the source of truth for XP.                |
| `achievements`      | `id` (`text`), `name`, `description`, `criteria` (`jsonb`), `created_at`                                                                                              | Static catalogue; readable by all authenticated users.                                                                   |
| `user_achievements` | `user_id`, `achievement_id`, `unlocked_at`; PK `(user_id, achievement_id)`                                                                                            | `(user_id, unlocked_at desc)`.                                                                                           |
| `friendships`       | `user_id`, `friend_id`, `created_at`; PK `(user_id, friend_id)`; check `user_id <> friend_id`                                                                        | Two rows per friendship or a canonical pair function; both columns indexed. RLS restricts to participants.               |
| `friend_requests`   | `id`, `sender_id`, `receiver_id`, `status`, `created_at`, `responded_at`; unique pending pair                                                                         | Partial unique index on pending requests; `(receiver_id, status)`.                                                       |
| `cosmetic_items`    | `id`, `category`, `name`, `asset_path`, `unlock_rule` (`jsonb`)                                                                                                       | Static catalogue.                                                                                                        |
| `user_cosmetics`    | `user_id`, `item_id`, `acquired_at`, `equipped_slot`                                                                                                                  | PK `(user_id, item_id)`; partial unique index per equipped slot.                                                         |
| `notifications`     | `id`, `user_id`, `type`, `payload` (`jsonb`), `read_at`, `created_at`                                                                                                 | `(user_id, read_at)` and `(user_id, created_at desc)`; retention policy later.                                           |

Design rules carried forward:

- **Progression is an append-only ledger.** `profiles.total_xp` and `current_level`
  are caches recalculated by trusted functions; no client ever writes them.
- **XP is earned from validated sessions**, not from client-reported totals, so
  `focus_sessions` stores server timestamps and validated durations.
- **Social reads go through privacy-aware projections.** When public profiles are
  exposed, it will be through a `security_invoker` view or a narrow function that
  joins `user_settings.profile_visibility`, not by widening the `profiles` SELECT
  policy. Friend-only visibility waits for `friendships`.
- **Catalogue tables stay static** and are readable; user-owned tables always carry a
  `user_id` ownership predicate plus an index that starts with `user_id`.
- **Leaderboards query the ledger by week**, so the `xp_transactions` indexes above
  are prerequisites; no weekly totals are stored on `profiles`.

## Applying migrations

Requires the Supabase CLI and a project reference. The CLI is not a project
dependency; use `npx supabase@3.5.0 <command>` or install it globally.

```bash
# Authenticate once (creates a CLI session, never commit the token)
npx supabase@3.5.0 login

# Link this repository to the hosted project
npx supabase@3.5.0 link --project-ref <project-ref>

# Review, then apply every migration in supabase/migrations
npx supabase@3.5.0 migration list
npx supabase@3.5.0 db push --dry-run
npx supabase@3.5.0 db push
```

Local development (needs Docker):

```bash
npx supabase@3.5.0 start
npx supabase@3.5.0 db reset        # applies migrations and supabase/seed.sql
npx supabase@3.5.0 test db        # runs supabase/tests/*.test.sql with pgTAP
```

`supabase/seed.sql` is intentionally empty. Do not seed demo accounts or focus
history: screens must never show fictional records as real ones.

## Verifying RLS

`supabase/tests/profiles_rls.test.sql` creates two auth users, switches the Postgres
role and JWT claims, and asserts:

- signup creates a profile with a valid username and a settings row;
- an invalid username aborts signup;
- each user sees only their own profile and settings;
- a user can update their own display name and privacy settings;
- a user cannot read or update another user's rows;
- a user cannot write XP, level or username directly;
- clients cannot insert profiles;
- username availability reports taken and free handles correctly;
- anonymous requests cannot read profiles.

The tests have **not been executed** in this environment because Docker and a Supabase
project are unavailable. A mocked frontend test never proves RLS. Run `test db` and
record the result in `DEVELOPMENT_LOG.md` before calling security verified.
