-- BC Track Hub: engagement numbers for Coaches > Today > Hub engagement.
-- Paste into Supabase > SQL Editor and click Run. Safe to run again. (Needs hub_visits.sql to have been run first.)
--
-- Active time: while a runner who picked their name has the hub open, the page counts only seconds that are
-- ACTIVE: the tab is on screen AND they scrolled, tapped or typed in the last 60 seconds. A page left open
-- for hours counts at most one minute. Every ~45 seconds it sends one small row (athlete id, page, seconds).
-- Anyone can SEND a row (no login); only signed-in coaches can READ them.
create table if not exists public.hub_active (
  id bigint generated always as identity primary key,
  ath text not null check (char_length(ath) between 1 and 80),
  page text not null default 'hub' check (char_length(page) between 1 and 40),
  secs int not null check (secs between 1 and 300),
  at timestamptz not null default now()
);
alter table public.hub_active enable row level security;
drop policy if exists "Athletes can log active time" on public.hub_active;
create policy "Athletes can log active time" on public.hub_active for insert to anon, authenticated
  with check (at between now() - interval '5 minutes' and now() + interval '5 minutes');
drop policy if exists "Coaches read active time" on public.hub_active;
create policy "Coaches read active time" on public.hub_active for select using (public.is_coach());
drop policy if exists "Coaches delete active time" on public.hub_active;
create policy "Coaches delete active time" on public.hub_active for delete using (public.is_coach());
create index if not exists hub_active_ath_at on public.hub_active (ath, at desc);
create index if not exists hub_active_at on public.hub_active (at desc);

-- One JSON object with the team-wide numbers. Days and hours are Indiana time.
-- "Own time" = visits on weekends or outside 3:00-6:00 PM on weekdays (they opened it because they wanted to).
create or replace function public.hub_engagement()
returns json language sql stable security definer set search_path = public as $$
  with v as (select ath, page, at, (at at time zone 'America/Indiana/Indianapolis') as lt from public.hub_visits),
       a as (select ath, page, secs, at from public.hub_active),
       d as (select gs::date as day from generate_series((now() at time zone 'America/Indiana/Indianapolis')::date - 13,
                                                         (now() at time zone 'America/Indiana/Indianapolis')::date, interval '1 day') gs)
  select case when not public.is_coach() then null else json_build_object(
    'visits_total', (select count(*) from v),
    'visits_7d',    (select count(*) from v where at > now() - interval '7 days'),
    'kids_total',   (select count(distinct ath) from v),
    'kids_7d',      (select count(distinct ath) from v where at > now() - interval '7 days'),
    'kids_3days_7d',(select count(*) from (select ath from v where at > now() - interval '7 days'
                                           group by ath having count(distinct lt::date) >= 3) x),
    'own_time_7d',  (select count(*) from v where at > now() - interval '7 days'
                       and (extract(isodow from lt) in (6,7) or extract(hour from lt) < 15 or extract(hour from lt) >= 18)),
    'secs_total',   (select coalesce(sum(secs),0) from a),
    'secs_7d',      (select coalesce(sum(secs),0) from a where at > now() - interval '7 days'),
    'active_kids_7d',(select count(distinct ath) from a where at > now() - interval '7 days'),
    'secs_by_ath_7d',(select coalesce(json_object_agg(ath, s), '{}'::json) from
                       (select ath, sum(secs) s from a where at > now() - interval '7 days' group by ath) x),
    'top_pages_7d', (select coalesce(json_agg(p order by n desc), '[]'::json) from
                       (select page as p, count(*) n from v where at > now() - interval '7 days' group by page order by n desc limit 5) x),
    'daily_14d',    (select json_agg(json_build_object('d', d.day,
                        'kids', (select count(distinct ath) from v where lt::date = d.day),
                        'visits', (select count(*) from v where lt::date = d.day)) order by d.day) from d)
  ) end
$$;
revoke all on function public.hub_engagement() from public, anon;
grant execute on function public.hub_engagement() to authenticated;

select 'hub engagement ready' as status;
