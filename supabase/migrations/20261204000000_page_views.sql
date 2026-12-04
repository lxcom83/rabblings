-- Visitor counter for rabblings.com: no cookies, no IP addresses, no ids that follow a visitor.
-- Each row is one page view (or one game started). Anyone may add a row; nobody can read rows directly.
-- The owner reads totals only, through site_stats().

create table if not exists public.page_views (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  path text not null check (char_length(path) <= 120),
  ref text check (char_length(ref) <= 80),            -- referring site, host name only
  kind text not null default 'view' check (kind in ('view', 'start')),
  device text check (device in ('phone', 'tablet', 'desktop')),
  tz text check (char_length(tz) <= 40),              -- browser time zone, e.g. Australia/Sydney: a rough region, never a location
  new_visit boolean not null default false            -- first page of a browser session
);
create index if not exists page_views_at on public.page_views (at);

alter table public.page_views enable row level security;
drop policy if exists "anyone can count a view" on public.page_views;
create policy "anyone can count a view" on public.page_views for insert to anon, authenticated with check (true);

-- Totals for the owner's stats page. Returns nothing for anyone else.
create or replace function public.site_stats(days int default 30)
returns json language plpgsql security definer set search_path = public as $$
declare since timestamptz := now() - make_interval(days => least(greatest(days, 1), 365)); r json;
begin
  if auth.uid() is distinct from '43035c88-6586-4306-aee3-13338f992f7e'::uuid then
    raise exception 'not allowed';
  end if;
  select json_build_object(
    'days', (select coalesce(json_agg(d order by d.day), '[]') from (
        select date_trunc('day', at at time zone 'Australia/Sydney')::date as day,
               count(*) filter (where kind = 'view') as views,
               count(*) filter (where new_visit) as visits,
               count(*) filter (where kind = 'start') as starts
        from page_views where at >= since group by 1) d),
    'pages', (select coalesce(json_agg(p), '[]') from (
        select path, count(*) as views from page_views where at >= since and kind = 'view' group by path order by 2 desc limit 15) p),
    'games', (select coalesce(json_agg(g), '[]') from (
        select path as game, count(*) as starts from page_views where at >= since and kind = 'start' group by path order by 2 desc) g),
    'refs', (select coalesce(json_agg(f), '[]') from (
        select ref, count(*) as visits from page_views where at >= since and new_visit and ref is not null and ref <> '' group by ref order by 2 desc limit 15) f),
    'devices', (select coalesce(json_agg(v), '[]') from (
        select device, count(*) as visits from page_views where at >= since and new_visit group by device order by 2 desc) v),
    'regions', (select coalesce(json_agg(z), '[]') from (
        select split_part(tz, '/', 1) || coalesce('/' || nullif(split_part(tz, '/', 2), ''), '') as region, count(*) as visits
        from page_views where at >= since and new_visit group by 1 order by 2 desc limit 15) z)
  ) into r;
  return r;
end $$;
revoke all on function public.site_stats(int) from public, anon;
grant execute on function public.site_stats(int) to authenticated;

-- Only the counted columns may be written, and nothing else: no reading, changing or deleting rows,
-- and no back-dating through the "at" column. (Known risk: no rate limit, so the public key could flood the table.)
revoke all on public.page_views from anon, authenticated;
grant insert (path, ref, kind, device, tz, new_visit) on public.page_views to anon, authenticated;
