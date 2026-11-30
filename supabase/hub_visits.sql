-- BC Track Hub: who's opening the hub (Coaches > Hub Logins).
-- Paste into Supabase > SQL Editor and click Run. Safe to run again.
-- When a runner who has picked their name opens the hub, the page saves one small row
-- (athlete id + page). Anyone can SEND a row (no login); only signed-in coaches can READ them.
create table if not exists public.hub_visits (
  id bigint generated always as identity primary key,
  ath text not null check (char_length(ath) between 1 and 80),
  page text not null default 'hub' check (char_length(page) between 1 and 40),
  at timestamptz not null default now()
);
alter table public.hub_visits enable row level security;
drop policy if exists "Athletes can log visits" on public.hub_visits;
create policy "Athletes can log visits" on public.hub_visits for insert to anon, authenticated
  with check (at between now() - interval '5 minutes' and now() + interval '5 minutes');
drop policy if exists "Coaches read visits" on public.hub_visits;
create policy "Coaches read visits" on public.hub_visits for select using (public.is_coach());
drop policy if exists "Coaches delete visits" on public.hub_visits;
create policy "Coaches delete visits" on public.hub_visits for delete using (public.is_coach());
create index if not exists hub_visits_ath_at on public.hub_visits (ath, at desc);
create index if not exists hub_visits_at on public.hub_visits (at desc);

-- One row per athlete: last visit, first visit, activity in the last 7 days, total, last page.
-- Days are counted in Indiana time.
create or replace function public.hub_visit_summary()
returns table (ath text, last_at timestamptz, first_at timestamptz, visits_7d int, days_7d int, visits_total int, last_page text)
language sql stable security definer set search_path = public as $$
  select v.ath,
         max(v.at),
         min(v.at),
         (count(*) filter (where v.at > now() - interval '7 days'))::int,
         (count(distinct (v.at at time zone 'America/Indiana/Indianapolis')::date) filter (where v.at > now() - interval '7 days'))::int,
         count(*)::int,
         (array_agg(v.page order by v.at desc))[1]
  from public.hub_visits v
  where public.is_coach()
  group by v.ath
$$;
revoke all on function public.hub_visit_summary() from public, anon;
grant execute on function public.hub_visit_summary() to authenticated;

select 'hub visits ready' as status;
