-- The outline (spec F-150, F-151): a presentation's sections and items, in
-- order. Claude may suggest it from the talk's type, purpose, audience and
-- minutes; the author shapes it. For now the outline stands on its own,
-- separate from the Topic Library: an assertion item holds the sentence the
-- author writes (Claude only ever writes an item's intent).
--
--   outline_sections: a part of the talk; section_page says whether it opens
--                     with a section page (a divider)
--   outline_items: one point in the talk, of a page type (assertion, a
--                  framing type such as hook or summary, or an engagement
--                  type: poll, knowledge check). label is the author's
--                  wording (for an assertion item, the assertion itself);
--                  intent is what the item is for, often Claude's
-- Readable by anyone with a role on the presentation; changed by its owner
-- and collaborators.

create table public.outline_sections (
  id uuid primary key default gen_random_uuid(),
  presentation_id uuid not null references public.presentations(id) on delete cascade,
  position integer not null default 0,
  title text not null default '',
  section_page boolean not null default true,
  created_at timestamptz not null default now()
);
create index outline_sections_presentation_idx on public.outline_sections (presentation_id, position);

create table public.outline_items (
  id uuid primary key default gen_random_uuid(),
  presentation_id uuid not null references public.presentations(id) on delete cascade,
  section_id uuid not null references public.outline_sections(id) on delete cascade,
  position integer not null default 0,
  page_type text not null default 'key_points',
  label text not null default '',
  intent text not null default '',
  minutes numeric(5, 2),
  suggested_by text not null default 'author' check (suggested_by in ('author', 'claude')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index outline_items_section_idx on public.outline_items (section_id, position);
create index outline_items_presentation_idx on public.outline_items (presentation_id);

alter table public.outline_sections enable row level security;
alter table public.outline_items enable row level security;
create policy "read outline sections" on public.outline_sections for select using (public.presentation_role(presentation_id) is not null);
create policy "shape outline sections" on public.outline_sections for all using (public.presentation_role(presentation_id) in ('owner', 'collaborator')) with check (public.presentation_role(presentation_id) in ('owner', 'collaborator'));
create policy "read outline items" on public.outline_items for select using (public.presentation_role(presentation_id) is not null);
create policy "shape outline items" on public.outline_items for all using (public.presentation_role(presentation_id) in ('owner', 'collaborator')) with check (public.presentation_role(presentation_id) in ('owner', 'collaborator'));
grant select, insert, update, delete on public.outline_sections, public.outline_items to authenticated;
grant all on public.outline_sections, public.outline_items to service_role;
