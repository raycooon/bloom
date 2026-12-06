-- Bloom Phase 2: access control for identity and preference tables.
--
-- Model: a user may read and update only their own rows. There is no client INSERT
-- path — the auth trigger is the only writer of new profiles and settings, and rows
-- disappear with the auth user through ON DELETE CASCADE. Progression columns are
-- protected by column-level UPDATE privileges, so even a crafted request cannot move
-- XP or level. Public profile projection is intentionally not exposed until the
-- social phase adds a privacy-aware view/function.

alter table public.profiles enable row level security;
alter table public.user_settings enable row level security;

revoke all on table public.profiles from anon, authenticated;
revoke all on table public.user_settings from anon, authenticated;

grant select on table public.profiles to authenticated;
grant update (display_name, avatar_preset, avatar_config) on table public.profiles to authenticated;

grant select on table public.user_settings to authenticated;
grant update (timezone, profile_visibility, show_focus_activity, notification_preferences)
  on table public.user_settings to authenticated;

create policy "profiles_select_own"
on public.profiles
for select
to authenticated
using ((select auth.uid()) = id);

create policy "profiles_update_own"
on public.profiles
for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy "user_settings_select_own"
on public.user_settings
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "user_settings_update_own"
on public.user_settings
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
