-- Visits to the About page (product owner, November 30, 2026: "how many people
-- click the about page", with names where they can be known). Each visit is
-- counted; a signed-in visitor is recorded by account, and a visit through a
-- personal link (made on People for a named person) by that link. Anyone else
-- is a random browser id only, for counting different visitors: no IP
-- address, no name. Administrators' own visits aren't recorded. Only the
-- server reads or writes these tables. Safe to run more than once.

create table if not exists public.about_links (
  id uuid primary key default gen_random_uuid(),
  token text not null unique,
  name text not null,
  email text not null default '',
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.page_visits (
  id bigserial primary key,
  page text not null default 'about',
  at timestamptz not null default now(),
  visitor text not null default '',
  user_id uuid references auth.users(id) on delete set null,
  link_id uuid references public.about_links(id) on delete set null
);
create index if not exists page_visits_page_at on public.page_visits (page, at desc);
create index if not exists page_visits_visitor on public.page_visits (visitor, at desc);

-- Where a request for a login link came from ('about' when sent from the About page).
alter table public.access_requests add column if not exists source text not null default '';

alter table public.about_links enable row level security;
alter table public.page_visits enable row level security;
revoke all on public.about_links, public.page_visits from anon, authenticated;
grant all on public.about_links, public.page_visits to service_role;
grant usage, select on sequence public.page_visits_id_seq to service_role;
