-- Useful queries for the QuietHaven Supabase SQL editor.
--
-- The schema itself lives in supabase/migrations - do not re-run it from
-- here. These are read-only lookups plus two maintenance statements.

-- 1. Events per day, split by type: is anyone using the app?
select name, date_trunc('day', created_at) as day, count(*)
from public.events
group by 1, 2
order by 2 desc, 1;

-- 2. Which places get opened the most
select detail as location, count(*)
from public.events
where name = 'location_view'
group by 1
order by 2 desc
limit 20;

-- 3. Latest activity
select name, detail, created_at
from public.events
order by created_at desc
limit 20;

-- 4. Current conditions per location (the view the app reads)
select *
from public.location_conditions
order by last_reported_at desc;

-- 5. Raw reports from the last day
select location_slug, noise, crowd, seating,
       parking_available, computers_available, created_at
from public.reports
where created_at > now() - interval '1 day'
order by created_at desc;

-- 6. Moderation: hide an abusive report (replace the id)
update public.reports
set status = 'hidden'
where id = '00000000-0000-0000-0000-000000000000';

-- 7. Housekeeping: delete reports that expired over a week ago
delete from public.reports
where expires_at < now() - interval '7 days';

-- 8. Check the row-level security policies
select tablename, policyname, cmd, roles
from pg_policies
where schemaname = 'public'
order by tablename, policyname;

-- 9. Check which privileges each role has
select table_name, grantee,
       string_agg(privilege_type, ', ' order by privilege_type) as privileges
from information_schema.role_table_grants
where table_schema = 'public' and table_name in ('reports', 'events')
group by 1, 2
order by 1, 2;
