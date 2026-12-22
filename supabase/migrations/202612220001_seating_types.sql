-- Optional seating types on reports (multi-select).
--
-- Values are keys ('tables', 'couches', 'bar', 'outdoor', 'standing'); the app
-- turns them into labels. The aggregated view returns the newest report's set.

alter table public.reports
  add column if not exists seating_types text[];

alter table public.reports drop constraint if exists reports_seating_types_check;
alter table public.reports add constraint reports_seating_types_check check (
  seating_types is null
  or (
    cardinality(seating_types) between 1 and 5
    and seating_types <@ array[
      'tables', 'couches', 'bar', 'outdoor', 'standing'
    ]::text[]
  )
);

alter table public.reports drop constraint if exists reports_has_condition;
alter table public.reports add constraint reports_has_condition check (
  noise is not null
  or crowd is not null
  or seating is not null
  or wifi_working is not null
  or outlets_working is not null
  or parking_available is not null
  or computers_available is not null
  or seating_types is not null
);

grant insert (
  location_slug,
  noise,
  crowd,
  seating,
  wifi_working,
  outlets_working,
  parking_available,
  computers_available,
  seating_types,
  note
) on public.reports to authenticated;

create or replace view public.location_conditions
with (security_invoker = true)
as
select
  location_slug,
  count(*) as report_count,
  max(created_at) as last_reported_at,
  (array_agg(noise order by created_at desc)
    filter (where noise is not null))[1] as noise,
  (array_agg(crowd order by created_at desc)
    filter (where crowd is not null))[1] as crowd,
  (array_agg(seating order by created_at desc)
    filter (where seating is not null))[1] as seating,
  (array_agg(wifi_working order by created_at desc)
    filter (where wifi_working is not null))[1] as wifi_working,
  (array_agg(outlets_working order by created_at desc)
    filter (where outlets_working is not null))[1] as outlets_working,
  (array_agg(parking_available order by created_at desc)
    filter (where parking_available is not null))[1] as parking_available,
  (array_agg(computers_available order by created_at desc)
    filter (where computers_available is not null))[1] as computers_available,
  (select r.seating_types
     from public.reports r
    where r.location_slug = reports.location_slug
      and r.status = 'visible'
      and r.expires_at > now()
      and r.seating_types is not null
    order by r.created_at desc
    limit 1) as seating_types
from public.reports
where status = 'visible' and expires_at > now()
group by location_slug;

grant select on public.location_conditions to anon, authenticated;
