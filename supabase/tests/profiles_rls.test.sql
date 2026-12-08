-- Row Level Security tests for profiles and user_settings.
--
-- Run against a migrated database with: supabase test db
-- Requires the pgTAP extension (available in the local Supabase stack).
--
-- These tests create auth users, which fire the signup trigger. They assert that a
-- signed-in user can only touch their own rows, that progression columns are not
-- writable by clients, and that anonymous requests are denied.

begin;

-- Resolve pgTAP from the extensions schema (the hosted harness connects with a
-- temporary login role whose default search_path is "$user", public).
set local search_path = extensions, public;

create extension if not exists pgtap with schema extensions;

select plan(20);

insert into auth.users (
  id,
  instance_id,
  aud,
  role,
  email,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at
)
values
  (
    '11111111-1111-4111-8111-111111111111',
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'alice@example.test',
    '{"provider":"email","providers":["email"]}',
    '{"username":"alice","display_name":"Alice"}',
    now(),
    now()
  ),
  (
    '22222222-2222-4222-8222-222222222222',
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'bob@example.test',
    '{"provider":"email","providers":["email"]}',
    '{"username":"bob","display_name":"Bob"}',
    now(),
    now()
  );

select is(
  (select username from public.profiles where id = '11111111-1111-4111-8111-111111111111'),
  'alice',
  'signup creates a profile from the supplied username'
);

select is(
  (select total_xp from public.profiles where id = '11111111-1111-4111-8111-111111111111'),
  0,
  'new profiles start with zero XP'
);

select is(
  (select current_level from public.profiles where id = '11111111-1111-4111-8111-111111111111'),
  1,
  'new profiles start at level one'
);

select is(
  (select count(*) from public.user_settings where user_id = '11111111-1111-4111-8111-111111111111'),
  1::bigint,
  'signup creates default settings'
);

select throws_ok(
  $$
    insert into auth.users (
      id, instance_id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    )
    values (
      '33333333-3333-4333-8333-333333333333',
      '00000000-0000-0000-0000-000000000000',
      'authenticated',
      'authenticated',
      'mallory@example.test',
      '{"provider":"email","providers":["email"]}',
      '{"username":"Not A Valid Username","display_name":"Mallory"}',
      now(),
      now()
    )
  $$,
  '22023',
  null::text,
  'signup rejects an invalid username'
);

set local role authenticated;
set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}';

select is(
  (select count(*) from public.profiles),
  1::bigint,
  'a user sees exactly one profile'
);

select is(
  (select username from public.profiles),
  'alice',
  'a user sees their own profile'
);

select is(
  (
    select count(*)
    from public.profiles
    where id = '22222222-2222-4222-8222-222222222222'
  ),
  0::bigint,
  'a user cannot read another user profile'
);

select lives_ok(
  $$ update public.profiles set display_name = 'Alice Updated' where id = '11111111-1111-4111-8111-111111111111' $$,
  'a user can update their own display name'
);

select throws_ok(
  $$ update public.profiles set total_xp = 5000 where id = '11111111-1111-4111-8111-111111111111' $$,
  '42501',
  null::text,
  'a user cannot write their own XP'
);

select throws_ok(
  $$ update public.profiles set current_level = 50 where id = '11111111-1111-4111-8111-111111111111' $$,
  '42501',
  null::text,
  'a user cannot write their own level'
);

select throws_ok(
  $$ update public.profiles set username = 'alice2' where id = '11111111-1111-4111-8111-111111111111' $$,
  '42501',
  null::text,
  'a user cannot change their username'
);

select throws_ok(
  $$ update public.profiles set id = '55555555-5555-4555-8555-555555555555' where id = '11111111-1111-4111-8111-111111111111' $$,
  '42501',
  null::text,
  'a user cannot change their profile id'
);

select throws_ok(
  $$ update public.profiles set created_at = now() - interval '1 day' where id = '11111111-1111-4111-8111-111111111111' $$,
  '42501',
  null::text,
  'a user cannot change their creation timestamp'
);

with changed as (
  update public.profiles
  set display_name = 'Owned'
  where id = '22222222-2222-4222-8222-222222222222'
  returning 1
)
select is(count(*), 0::bigint, 'a user cannot update another user profile')
from changed;

select throws_ok(
  $$
    insert into public.profiles (id, username, display_name)
    values ('44444444-4444-4444-8444-444444444444', 'mallory', 'Mallory')
  $$,
  '42501',
  null::text,
  'clients cannot insert profiles directly'
);

select is(
  (select count(*) from public.user_settings),
  1::bigint,
  'a user sees only their own settings'
);

select lives_ok(
  $$
    update public.user_settings
    set timezone = 'Europe/London', profile_visibility = 'public'
    where user_id = '11111111-1111-4111-8111-111111111111'
  $$,
  'a user can update their own privacy settings'
);

set local request.jwt.claims = '{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated"}';

select is(
  (select count(*) from public.user_settings),
  1::bigint,
  'another user sees only their own settings'
);

set local role anon;

select throws_ok(
  $$ select * from public.profiles $$,
  '42501',
  null::text,
  'anonymous requests cannot read profiles'
);

select * from finish();

rollback;
