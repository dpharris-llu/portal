-- Materials of a presentation (spec F-161, F-163): Library items attached to
-- a presentation, for gathering while building, for handouts, and (when
-- marked shared) for the audience's phones. Only items the person can read
-- (their own, or the LLU library's) can be attached.

create table public.presentation_materials (
  presentation_id uuid not null references public.presentations(id) on delete cascade,
  item_id uuid not null references public.library_items(id) on delete cascade,
  position integer not null default 0,
  shared boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (presentation_id, item_id)
);

alter table public.presentation_materials enable row level security;
create policy "read materials" on public.presentation_materials for select using (public.presentation_role(presentation_id) is not null);
create policy "attach materials" on public.presentation_materials for all
  using (public.presentation_role(presentation_id) in ('owner', 'collaborator'))
  with check (public.presentation_role(presentation_id) in ('owner', 'collaborator') and exists (select 1 from public.library_items i where i.id = item_id));
grant select, insert, update, delete on public.presentation_materials to authenticated;
grant all on public.presentation_materials to service_role;
