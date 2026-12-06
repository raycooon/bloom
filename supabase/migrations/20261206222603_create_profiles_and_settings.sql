-- Bloom Phase 2: persistent identity and preference tables.
--
-- `profiles.current_level` and `profiles.total_xp` are a denormalised cache of the
-- progression ledger planned for Phase 3. Only server-side code may write them:
-- authenticated clients receive column-level UPDATE privileges for presentation
-- fields only (see the RLS migration). Usernames are compared case-insensitively
-- through a functional unique index.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  display_name text not null,
  avatar_preset text not null default 'rowan',
  avatar_config jsonb not null default '{}'::jsonb,
  current_level integer not null default 1,
  total_xp integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_format check (username ~ '^[a-z0-9_]{3,20}$'),
  constraint profiles_display_name_length check (char_length(btrim(display_name)) between 1 and 40),
  constraint profiles_avatar_preset_format check (avatar_preset ~ '^[a-z0-9-]{1,32}$'),
  constraint profiles_avatar_config_object check (jsonb_typeof(avatar_config) = 'object'),
  constraint profiles_level_range check (current_level >= 1),
  constraint profiles_xp_non_negative check (total_xp >= 0)
);

comment on table public.profiles is
  'Public-facing identity and cached progression for one auth user. One row per user.';
comment on column public.profiles.username is
  'Lowercase handle, unique case-insensitively. Never changed by clients after creation.';
comment on column public.profiles.avatar_config is
  'Reserved for the Phase 4 layered avatar configuration; an empty object until then.';
comment on column public.profiles.current_level is
  'Cached level. Written only by trusted progression functions, never by clients.';
comment on column public.profiles.total_xp is
  'Cached lifetime XP. Written only by trusted progression functions, never by clients.';

create unique index profiles_username_unique on public.profiles (lower(username));

create table public.user_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  timezone text not null default 'UTC',
  profile_visibility text not null default 'private',
  show_focus_activity boolean not null default false,
  notification_preferences jsonb not null default '{"email": false, "inApp": true}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint user_settings_timezone_length check (char_length(timezone) between 1 and 64),
  constraint user_settings_visibility_allowed check (
    profile_visibility in ('private', 'friends', 'public')
  ),
  constraint user_settings_notifications_object check (
    jsonb_typeof(notification_preferences) = 'object'
  )
);

comment on table public.user_settings is
  'Private per-user preferences. Readable and writable only by the owning user.';
comment on column public.user_settings.profile_visibility is
  'Private by default. Controls the future public profile projection, not the owner''s own read.';
comment on column public.user_settings.show_focus_activity is
  'Opt-in for sharing focus events with friends in a later phase.';

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

create trigger user_settings_set_updated_at
before update on public.user_settings
for each row
execute function public.set_updated_at();

-- Creates the profile and settings rows in the same transaction as the auth user, so
-- a failed profile insert rolls the signup back instead of leaving a half-created
-- account. Username and display name come from client-supplied metadata and are
-- therefore treated as untrusted input: format and length are enforced here, and
-- progression fields are never read from metadata.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_username text;
  v_display_name text;
  v_base text;
  v_suffix integer := 0;
begin
  v_display_name := btrim(coalesce(new.raw_user_meta_data ->> 'display_name', ''));
  if v_display_name = '' then
    v_display_name := coalesce(
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Student'
    );
  end if;
  v_display_name := left(v_display_name, 40);

  v_username := lower(btrim(coalesce(new.raw_user_meta_data ->> 'username', '')));

  if v_username = '' then
    -- OAuth and other providers may not supply a username. Derive a safe handle from
    -- the email local part and add a counter only when it is already taken.
    v_base := left(
      regexp_replace(split_part(coalesce(new.email, ''), '@', 1), '[^a-z0-9_]', '', 'g'),
      15
    );
    if char_length(v_base) < 3 then
      v_base := 'student';
    end if;

    v_username := v_base;
    while exists (select 1 from public.profiles p where lower(p.username) = v_username) loop
      v_suffix := v_suffix + 1;
      v_username := left(v_base, 12) || '_' || v_suffix::text;
    end loop;
  elsif v_username !~ '^[a-z0-9_]{3,20}$' then
    raise exception 'Username must be 3-20 characters using letters, numbers and underscores.'
      using errcode = '22023';
  end if;

  insert into public.profiles (id, username, display_name)
  values (new.id, v_username, v_display_name);

  insert into public.user_settings (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();

-- Registration pre-checks availability through a narrow RPC instead of reading other
-- users' rows. The unique index remains the authority against races.
create function public.is_username_available(candidate text)
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select case
    when lower(btrim(coalesce(candidate, ''))) !~ '^[a-z0-9_]{3,20}$' then false
    else not exists (
      select 1
      from public.profiles p
      where lower(p.username) = lower(btrim(candidate))
        and p.id <> coalesce(auth.uid(), '00000000-0000-0000-0000-000000000000'::uuid)
    )
  end;
$$;

-- Supabase grants EXECUTE on new functions in public directly to anon,
-- authenticated and service_role, in addition to PostgreSQL's global PUBLIC grant.
-- Revoke from every API role so trigger functions are reachable only through their
-- triggers. Trigger execution is not gated by EXECUTE privileges.
revoke all on function public.set_updated_at()
  from public, anon, authenticated, service_role;
revoke all on function public.handle_new_user()
  from public, anon, authenticated, service_role;

revoke all on function public.is_username_available(text) from public;

grant execute on function public.is_username_available(text) to anon, authenticated;
