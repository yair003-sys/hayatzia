-- Birthday badge (2026-11-30): other fans can read birth_md (month-day only) for the badge, but never the full
-- birth_date (with its year). birth_md is the month and day of the fan's birth date.
begin;
select plan(4);

insert into auth.users (id, aud, role, email) values
  ('00000000-0000-0000-0000-0000000bd001', 'authenticated', 'authenticated', 'bd1@test.local'),
  ('00000000-0000-0000-0000-0000000bd002', 'authenticated', 'authenticated', 'bd2@test.local');
insert into public.profiles (user_id, nick, team_id, birth_date) values
  ('00000000-0000-0000-0000-0000000bd001', 'חוגג', 'mta', date '1998-03-14'),
  ('00000000-0000-0000-0000-0000000bd002', 'צופה', 'mta', null);

-- the generated value is the month-day, with no year.
select is((select birth_md from public.profiles where user_id = '00000000-0000-0000-0000-0000000bd001'), '03-14',
  'birth_md holds the month and day only');
select is((select birth_md from public.profiles where user_id = '00000000-0000-0000-0000-0000000bd002'), null,
  'a fan with no birth date has no birth_md');

-- another fan can read birth_md (for the badge) but never the full birth_date.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000bd002","role":"authenticated"}', true);
set local role authenticated;
select is((select birth_md from public.profiles where user_id = '00000000-0000-0000-0000-0000000bd001'), '03-14',
  'another fan can read the month-day for the badge');
select throws_ok($$ select birth_date from public.profiles where user_id = '00000000-0000-0000-0000-0000000bd001' $$,
  '42501', null, 'the full birth date (with the year) stays unreadable');
reset role;

select * from finish();
rollback;
