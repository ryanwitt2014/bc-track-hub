-- Bison Legacy Program: mentor interest-form answers and coach notes are coaches-only.
-- Pairings, elementary roster, shared goals and Legacy moments ("legacy") stay readable so mentors and mentees can see each other.
-- Run once in Supabase → SQL Editor.
drop policy if exists "Anyone can read the hub" on public.hub_data;
create policy "Anyone can read the hub" on public.hub_data for select
  using (key not in ('midnotes', 'interest', 'speedprof', 'sprinttest', 'legacy_private') or public.is_coach());
select 'legacy_private is coaches-only' as status;
