-- QuietHaven: community condition reports
-- Apply in the Supabase SQL editor or with `supabase db push`.
--
-- Design notes:
--   * location_slug points at the app's static dataset for now; a locations
--     table can replace it later without touching the report rows.
--   * Reports expire after 3 hours, so stale conditions never look current.
--   * Clients may only insert condition columns. Identity, status and
--     timestamps are database-controlled defaults.
--   * RLS is enabled and every table has explicit policies.

create extension if not exists pgcrypto;

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  location_slug text not null
    check (location_slug ~ '^[a-z0-9-]{1,120}$'),
  user_id uuid not null
    default auth.uid()
    references auth.users (id) on delete cascade,
  noise text check (noise in ('quiet', 'moderate', 'lively')),
  crowd text check (crowd in ('low', 'moderate', 'high')),
  seating text check (seating in ('plenty', 'limited', 'none')),
  wifi_working boolean,
  outlets_working boolean,
  note text check (note is null or char_length(note) <= 500),
  status text not null default 'visible'
    check (status in ('visible', 'flagged', 'hidden')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '3 hours',
  constraint reports_has_condition check (
    noise is not null
    or crowd is not null
    or seating is not null
    or wifi_working is not null
    or outlets_working is not null
  )
);

comment on table public.reports is
  'Short-lived community reports about the conditions at a location.';

create index if not exists reports_slug_created_idx
  on public.reports (location_slug, created_at desc);
create index if not exists reports_expires_idx
  on public.reports (expires_at);
create index if not exists reports_user_created_idx
  on public.reports (user_id, created_at desc);

alter table public.reports enable row level security;

-- Rate limit: 10 reports per hour per account, and 2 per location per 30 min.
create or replace function public.can_submit_report(target_slug text)
returns boolean
language sql
security definer
set search_path = public
as $$
  select auth.uid() is not null
    and (
      select count(*) from public.reports r
      where r.user_id = auth.uid()
        and r.created_at > now() - interval '1 hour'
    ) < 10
    and (
      select count(*) from public.reports r
      where r.user_id = auth.uid()
        and r.location_slug = target_slug
        and r.created_at > now() - interval '30 minutes'
    ) < 2;
$$;

revoke all on function public.can_submit_report(text) from public;
grant execute on function public.can_submit_report(text) to authenticated;

create policy "Anyone can read current reports"
  on public.reports for select
  to anon, authenticated
  using (status = 'visible' and expires_at > now());

create policy "Users can read their own reports"
  on public.reports for select
  to authenticated
  using (user_id = auth.uid());

create policy "Users can submit reports"
  on public.reports for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and public.can_submit_report(location_slug)
  );

-- No update or delete policies: only the service role can moderate reports.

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
    filter (where outlets_working is not null))[1] as outlets_working
from public.reports
where status = 'visible' and expires_at > now()
group by location_slug;

comment on view public.location_conditions is
  'Latest non-expired report values per location.';

grant select on public.location_conditions to anon, authenticated;

-- Table privileges: read through RLS, insert only the condition columns.
grant select on public.reports to anon, authenticated;
grant insert (
  location_slug,
  noise,
  crowd,
  seating,
  wifi_working,
  outlets_working,
  note
) on public.reports to authenticated;
