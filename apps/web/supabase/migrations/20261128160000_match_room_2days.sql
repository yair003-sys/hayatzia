-- Open the match room two days before kick-off instead of 30 minutes (owner 2026-11-28).
-- match_room_open gates both the live match chat and the predictions, via RLS. Only the "before" bound moves here;
-- the room still closes 170 minutes after kick-off, and the post-match crowd verdict (which also requires a finished
-- status) is unaffected.
create or replace function public.match_room_open(p_kickoff timestamptz, p_at timestamptz default now()) returns boolean
language sql immutable as $$
  select p_at >= p_kickoff - interval '48 hours' and p_at < p_kickoff + interval '170 minutes'
$$;
