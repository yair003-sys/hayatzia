-- Birthday badge (owner 2026-11-29): fans asked that on a fan's birthday a small symbol accompany them, and the owner
-- chose the social version — other fans see it too. We expose only the month-and-day, never the year, so no age or full
-- birth date can leak. birth_date stays a protected, ungranted column; we add a generated column that holds only MM-DD
-- and grant SELECT on that one column. extract()/lpad() are immutable (to_char is only STABLE), so the month-day value
-- can be a STORED generated column.
alter table public.profiles
  add column birth_md text generated always as (
    lpad(extract(month from birth_date)::text, 2, '0') || '-' || lpad(extract(day from birth_date)::text, 2, '0')
  ) stored;

grant select (birth_md) on public.profiles to authenticated;

comment on column public.profiles.birth_md is
  'Month-day of birth_date (MM-DD) for the birthday badge. Safe to read: carries no year, so no age or full birth date. birth_date itself stays ungranted.';
