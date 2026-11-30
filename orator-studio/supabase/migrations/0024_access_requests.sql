-- Requests to join (product owner, November 30, 2026): someone who hasn't been
-- invited can ask for an invitation on the sign-in page. The request is kept
-- here for administrators, who see it on People and invite or decline it.
-- Only the server (service role) reads or writes this table: visitors can't
-- see anyone's request, not even their own. Safe to run more than once.

create table if not exists public.access_requests (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  first_name text not null default '',
  last_name text not null default '',
  note text not null default '',
  status text not null default 'waiting' check (status in ('waiting', 'invited', 'declined')),
  created_at timestamptz not null default now(),
  handled_at timestamptz,
  handled_by uuid references auth.users(id) on delete set null
);
-- One open request per address: asking again updates it.
create unique index if not exists access_requests_waiting_email on public.access_requests (lower(email)) where status = 'waiting';
create index if not exists access_requests_status_idx on public.access_requests (status, created_at desc);

alter table public.access_requests enable row level security;
-- No policies: nobody reads or writes it through the public API; the server uses the service role.
revoke all on public.access_requests from anon, authenticated;
grant all on public.access_requests to service_role;
