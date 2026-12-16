-- QuietHaven: amenity confirmations and self-service deletion
--
--   * Reports can now confirm parking and computers, not just conditions.
--   * A signed-in user can delete their own reports (an accidental report),
--     while everyone else's stay untouchable.
--   * The aggregated view is rebuilt with the new fields.
--
-- Apply in the Supabase SQL editor or with `supabase db push`.

alter table public.reports
  add column if not exists parking_available boolean,
  add column if not exists computers_available boolean;

alter table public.reports drop constraint if exists reports_has_condition;
alter table public.reports add constraint reports_has_condition check (
  noise is not null
  or crowd is not null
  or seating is not null
  or wifi_working is not null
  or outlets_working is not null
  or parking_available is not null
  or computers_available is not null
);

drop policy if exists "Users can delete their own reports"
  on public.reports;
create policy "Users can delete their own reports"
  on public.reports for delete
  to authenticated
  using (user_id = auth.uid());

-- The policy allows it, but the role also needs the table privilege.
grant delete on public.reports to authenticated;

grant insert (
  location_slug,
  noise,
  crowd,
  seating,
  wifi_working,
  outlets_working,
  parking_available,
  computers_available,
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
    filter (where computers_available is not null))[1] as computers_available
from public.reports
where status = 'visible' and expires_at > now()
group by location_slug;

grant select on public.location_conditions to anon, authenticated;
