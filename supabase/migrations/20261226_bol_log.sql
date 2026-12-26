-- Check a BOL: who read a photo and when, for the daily limit. Never the photo or what it says.
create table if not exists public.bol_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  user_id uuid references auth.users(id) on delete set null,
  ok boolean not null default true,
  ms integer, model text, error text
);
create index if not exists bol_log_user_at on public.bol_log (user_id, at desc);
alter table public.bol_log enable row level security;
revoke all on public.bol_log from anon, authenticated;
grant select on public.bol_log to authenticated;
drop policy if exists "admins read bol_log" on public.bol_log;
create policy "admins read bol_log" on public.bol_log for select to authenticated using ((select public.is_admin()));
