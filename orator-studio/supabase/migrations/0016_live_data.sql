-- Live data (product owner, November 29, 2026): pages can show data from a
-- feed (a weather forecast first) and refresh it. Administrators alone set up
-- connections and approve the hosts they come from; everyone signed in can
-- use a connection on their pages. The server fetches only from approved
-- hosts, so it can't be used to fetch arbitrary addresses.

create table if not exists public.data_hosts (
  host text primary key check (host = lower(host) and host !~ '[/:@\s]'),
  added_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.data_connections (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid default auth.uid() references auth.users(id) on delete set null,
  name text not null,
  url text not null check (url ~ '^https://'),
  refresh_minutes integer not null default 15 check (refresh_minutes between 1 and 1440),
  -- Which list in the feed holds the points, and which fields give each point's time, label, value and line.
  mapping jsonb not null default '{}',
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.data_hosts enable row level security;
alter table public.data_connections enable row level security;

drop policy if exists "read data hosts" on public.data_hosts;
drop policy if exists "admins change data hosts" on public.data_hosts;
create policy "read data hosts" on public.data_hosts for select to authenticated using (true);
create policy "admins change data hosts" on public.data_hosts for all to authenticated using (public.is_app_admin()) with check (public.is_app_admin());

drop policy if exists "read data connections" on public.data_connections;
drop policy if exists "admins change data connections" on public.data_connections;
create policy "read data connections" on public.data_connections for select to authenticated using (true);
create policy "admins change data connections" on public.data_connections for all to authenticated using (public.is_app_admin()) with check (public.is_app_admin());

grant select, insert, update, delete on public.data_hosts, public.data_connections to authenticated;
grant all on public.data_hosts, public.data_connections to service_role;
