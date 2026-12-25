-- QuietHaven: visitor reviews
-- Apply in the Supabase SQL editor or with `supabase db push`.
--
-- Design notes:
--   * A review is permanent visitor opinion (stars + optional short
--     text + optional highlight chips), unlike condition reports which
--     expire after 3 hours.
--   * Reviews start as 'pending' and only become public when the
--     developer sets status = 'approved' in the table editor.
--     status = 'rejected' keeps a review hidden forever.
--   * Clients may only insert rating/body/chips. Identity (user_id),
--     status and timestamps are database-controlled defaults.
--   * Authors can read and delete their own reviews (including
--     pending ones, so they can fix mistakes). There is deliberately
--     no client update policy: no editing after submit, delete and
--     re-submit instead. One live review per location per day.

create extension if not exists pgcrypto;

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  location_slug text not null
    check (location_slug ~ '^[a-z0-9-]{1,120}$'),
  user_id uuid not null
    default auth.uid()
    references auth.users (id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  body text check (body is null or char_length(body) <= 280),
  chips text[] not null default '{}'
    check (
      cardinality(chips) <= 5
      and chips <@ array[
        'Quiet',
        'Good Wi-Fi',
        'Plenty of outlets',
        'Clean',
        'Friendly staff'
      ]::text[]
    ),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

comment on table public.reviews is
  'Visitor reviews. Pending until the developer approves them.';

create index if not exists reviews_slug_status_created_idx
  on public.reviews (location_slug, status, created_at desc);
create index if not exists reviews_user_created_idx
  on public.reviews (user_id, created_at desc);

alter table public.reviews enable row level security;

-- Rate limit: 5 reviews per hour per account, and 1 per location per day.
create or replace function public.can_submit_review(target_slug text)
returns boolean
language sql
security definer
set search_path = public
as $$
  select auth.uid() is not null
    and (
      select count(*) from public.reviews r
      where r.user_id = auth.uid()
        and r.created_at > now() - interval '1 hour'
    ) < 5
    and (
      select count(*) from public.reviews r
      where r.user_id = auth.uid()
        and r.location_slug = target_slug
        and r.created_at > now() - interval '1 day'
    ) < 1;
$$;

revoke all on function public.can_submit_review(text) from public;
grant execute on function public.can_submit_review(text) to authenticated;

create policy "Anyone can read approved reviews"
  on public.reviews for select
  to anon, authenticated
  using (status = 'approved');

create policy "Users can read their own pending reviews"
  on public.reviews for select
  to authenticated
  using (user_id = auth.uid() and status = 'pending');

create policy "Users can submit pending reviews"
  on public.reviews for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and status = 'pending'
    and public.can_submit_review(location_slug)
  );

create policy "Users can delete their own reviews"
  on public.reviews for delete
  to authenticated
  using (user_id = auth.uid());

-- No update policy: moderation changes status via the dashboard
-- (service role bypasses RLS).

-- Public read view: exposes is_own instead of the raw user_id, so
-- anonymous ids cannot be correlated across locations via the API.
-- security_invoker makes the view follow the caller's RLS policies.
create or replace view public.location_reviews
with (security_invoker = true)
as
select
  id,
  location_slug,
  rating,
  body,
  chips,
  status,
  created_at,
  (user_id = auth.uid()) as is_own
from public.reviews;

comment on view public.location_reviews is
  'Reviews visible to the caller (approved, plus own pending) with is_own flag.';

grant select on public.location_reviews to anon, authenticated;

-- Table privileges: read through RLS, insert only review content.
grant select on public.reviews to anon, authenticated;
grant insert (location_slug, rating, body, chips)
  on public.reviews to authenticated;
grant delete on public.reviews to authenticated;
