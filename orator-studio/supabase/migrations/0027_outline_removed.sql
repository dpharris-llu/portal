-- The Plan's removed items and replaced outlines (Archive and Trash, step 2;
-- product owner, December 1, 2026). Removing an item or a section, or
-- replacing the outline with a suggestion, no longer erases anything: the
-- rows are marked removed, with a batch id shared by everything removed in
-- one step, so the Plan can list them and bring them back with their
-- evidence links (which are kept). Safe to run more than once.

alter table public.outline_sections add column if not exists removed_at timestamptz;
alter table public.outline_sections add column if not exists removed_batch text;
alter table public.outline_items add column if not exists removed_at timestamptz;
alter table public.outline_items add column if not exists removed_batch text;

create index if not exists outline_items_removed_idx on public.outline_items (presentation_id, removed_batch) where removed_at is not null;
create index if not exists outline_sections_removed_idx on public.outline_sections (presentation_id, removed_batch) where removed_at is not null;
