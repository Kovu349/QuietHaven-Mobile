-- Allow the Near me event in the anonymous events log.

alter table public.events drop constraint if exists events_name_check;
alter table public.events add constraint events_name_check
  check (name in ('app_open', 'location_view', 'near_me'));
