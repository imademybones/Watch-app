-- Run this once in your Supabase project's SQL editor (Dashboard > SQL Editor > New query).
-- Creates the shared watchlist table, enables Row Level Security, and adds the
-- permissive policies the app needs to work with just the public anon key
-- (no login). See the README's "Security note" before using this for anything
-- more sensitive than a family watchlist.

create table if not exists public.watch_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in ('tv', 'movie')),
  season_info text,
  streaming_services text[] not null default '{}',
  genre text,
  poster_path text,
  watch_together boolean not null default false,
  rotten_tomatoes_rating integer check (rotten_tomatoes_rating between 0 and 100),
  status text not null default 'to_watch' check (status in ('to_watch', 'watching', 'watched')),
  notes text,
  added_at timestamptz not null default now()
);

-- Safe to re-run against a table created from an earlier version of this script.
alter table public.watch_items add column if not exists poster_path text;
alter table public.watch_items add column if not exists streaming_services text[] not null default '{}';

-- One-time backfill from the old single-value column, if it's still there.
-- Only touches rows that haven't been migrated yet (still the empty default).
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'watch_items' and column_name = 'streaming_service'
  ) then
    update public.watch_items
      set streaming_services = array[streaming_service]
      where streaming_service is not null and streaming_services = '{}';
  end if;
end $$;

alter table public.watch_items enable row level security;

-- RLS policies (below) only filter *which rows* a role can see once it already
-- has table-level access — they don't grant that access themselves. Without
-- these grants, Postgres rejects every request with "permission denied for
-- table watch_items" (42501), no matter how permissive the policies are.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.watch_items to anon, authenticated;

-- Anyone with the project's anon key (i.e. anyone running this app with your
-- .env.local values) can read and write. There's no per-user login, so treat
-- the anon key like a shared household password, not a public secret.
drop policy if exists "Anyone can read watch_items" on public.watch_items;
create policy "Anyone can read watch_items"
  on public.watch_items for select
  using (true);

drop policy if exists "Anyone can insert watch_items" on public.watch_items;
create policy "Anyone can insert watch_items"
  on public.watch_items for insert
  with check (true);

drop policy if exists "Anyone can update watch_items" on public.watch_items;
create policy "Anyone can update watch_items"
  on public.watch_items for update
  using (true)
  with check (true);

drop policy if exists "Anyone can delete watch_items" on public.watch_items;
create policy "Anyone can delete watch_items"
  on public.watch_items for delete
  using (true);

-- Include this table in realtime change broadcasts so both devices live-update.
-- Wrapped so re-running this script doesn't error if it's already added.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'watch_items'
  ) then
    alter publication supabase_realtime add table public.watch_items;
  end if;
end $$;
