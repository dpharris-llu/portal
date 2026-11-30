-- Evidence for the outline (product owner, November 28, 2026: "Presentation
-- first. From each section, search for evidence. Then build the slides based
-- on the evidence."). Facts from the author's Body of Knowledge link directly
-- to outline items, each marked supports, qualifies or contradicts, as an
-- assertion's facts are. "Save to Topic Library" files a section as a topic
-- and its assertion items as assertions with those links; the ties are kept
-- so saving again updates rather than duplicates.

create table if not exists public.outline_item_facts (
  item_id uuid not null references public.outline_items(id) on delete cascade,
  fact_id uuid not null references public.facts(id) on delete cascade,
  presentation_id uuid not null references public.presentations(id) on delete cascade,
  role text not null default 'supports' check (role in ('supports', 'qualifies', 'contradicts')),
  created_at timestamptz not null default now(),
  primary key (item_id, fact_id)
);
create index if not exists outline_item_facts_presentation_idx on public.outline_item_facts (presentation_id);

alter table public.outline_item_facts enable row level security;
drop policy if exists "read outline evidence" on public.outline_item_facts;
create policy "read outline evidence" on public.outline_item_facts for select using (public.presentation_role(presentation_id) is not null);
-- Link only facts the person can read, on presentations they can shape.
drop policy if exists "link outline evidence" on public.outline_item_facts;
create policy "link outline evidence" on public.outline_item_facts for all
  using (public.presentation_role(presentation_id) in ('owner', 'collaborator'))
  with check (public.presentation_role(presentation_id) in ('owner', 'collaborator') and exists (select 1 from public.facts f where f.id = fact_id));
grant select, insert, update, delete on public.outline_item_facts to authenticated;
grant all on public.outline_item_facts to service_role;

alter table public.outline_sections add column if not exists topic_id uuid references public.topics(id) on delete set null;
alter table public.outline_items add column if not exists assertion_id uuid references public.assertions(id) on delete set null;
