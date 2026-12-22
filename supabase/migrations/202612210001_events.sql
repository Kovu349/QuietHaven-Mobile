-- QuietHaven: anonymous usage events
--
-- Counts app opens and location views so the developer can tell whether
-- anyone is actually using the app. No user id, no IP, no device info.
-- Clients may only insert; reading happens in the dashboard or SQL editor.

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  name text not null check (name in ('app_open', 'location_view')),
  detail text check (detail is null or char_length(detail) <= 120),
  created_at timestamptz not null default now()
);

comment on table public.events is
  'Anonymous usage counts. Insert-only for clients, no personal data.';

create index if not exists events_name_created_idx
  on public.events (name, created_at desc);

alter table public.events enable row level security;

drop policy if exists "Anyone can log an event" on public.events;
create policy "Anyone can log an event"
  on public.events for insert
  to anon, authenticated
  with check (true);

-- Insert only these columns; id and created_at are database defaults.
grant insert (name, detail) on public.events to anon, authenticated;
