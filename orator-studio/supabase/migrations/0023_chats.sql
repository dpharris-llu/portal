-- Ask Claude (product owner, November 30, 2026): a chat behind the ✦ button
-- on every screen. Each person's recent chats (the last 20) are kept,
-- private to them. Safe to run more than once.

create table if not exists public.chats (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null default '',
  messages jsonb not null default '[]'::jsonb,
  presentation_id uuid references public.presentations(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists chats_owner_idx on public.chats (owner_id, updated_at desc);

alter table public.chats enable row level security;
drop policy if exists "own chats" on public.chats;
create policy "own chats" on public.chats for all using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
grant select, insert, update, delete on public.chats to authenticated;
grant all on public.chats to service_role;
