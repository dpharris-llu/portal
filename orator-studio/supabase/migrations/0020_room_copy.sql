-- The room copy (product owner, November 30, 2026): in a live session the
-- audience sees the presentation on their own screens, following the
-- presenter, and may go back only to pages already shown. The presenter's
-- browser sends a copy of the pages as the room may see them (no speaker
-- notes, no unrevealed answers); the server keeps it a week and serves only
-- the pages shown. Only the server (service role) reads or writes it.
-- Safe to run more than once.

create table if not exists public.live_rooms (
  session_id uuid primary key,
  code text not null,
  copy jsonb not null,
  shown text[] not null default '{}',
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days'
);
create index if not exists live_rooms_code_idx on public.live_rooms (code, created_at desc);

alter table public.live_rooms enable row level security;
grant all on public.live_rooms to service_role;

-- Add a page to those shown, once, in the order first shown.
create or replace function public.live_show_page(p_session uuid, p_slide text)
returns void language sql set search_path = '' as $$
  update public.live_rooms set shown = array_append(shown, p_slide)
  where session_id = p_session and not (p_slide = any(shown));
$$;
revoke all on function public.live_show_page(uuid, text) from public, anon, authenticated;
grant execute on function public.live_show_page(uuid, text) to service_role;
