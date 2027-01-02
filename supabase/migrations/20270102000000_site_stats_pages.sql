-- The stats page adds up each game from the list of pages, so the list is no longer cut at fifteen.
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
        select path, count(*) as views from page_views where at >= since and kind = 'view' group by path order by 2 desc limit 200) p),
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
