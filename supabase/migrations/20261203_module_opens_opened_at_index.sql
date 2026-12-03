-- The admin page reads the newest 10,000 lesson opens, newest first. access_log and security_events
-- already have an index on their time column for the same kind of read; module_opens only had one that
-- starts with the user. With this the read stays a short walk of the index however long the history gets.
-- Applied to the live database on 2026-12-03.
create index if not exists module_opens_opened_at on public.module_opens (opened_at desc);
