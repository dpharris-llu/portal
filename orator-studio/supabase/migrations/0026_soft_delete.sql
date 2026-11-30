-- Archive and Trash, step 1 (product owner, November 30, 2026: "allergic to
-- hard deletes"). Presentations, Library items and Ask AI chats are never
-- erased by the app: archiving puts one out of sight (it comes back any time),
-- deleting moves it to Trash (it comes back from there; kept forever for now).
-- Who deleted it and when is recorded by the database itself. Safe to run
-- more than once.

alter table public.presentations add column if not exists archived_at timestamptz;
alter table public.presentations add column if not exists deleted_at timestamptz;
alter table public.presentations add column if not exists deleted_by uuid references auth.users(id) on delete set null;

alter table public.library_items add column if not exists archived_at timestamptz;
alter table public.library_items add column if not exists deleted_at timestamptz;
alter table public.library_items add column if not exists deleted_by uuid references auth.users(id) on delete set null;

alter table public.chats add column if not exists archived_at timestamptz;
alter table public.chats add column if not exists deleted_at timestamptz;
alter table public.chats add column if not exists deleted_by uuid references auth.users(id) on delete set null;

-- Who moved it to Trash: set from the signed-in person, not trusted from the browser.
create or replace function public.stamp_deleted_by() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.deleted_at is not null and old.deleted_at is null then
    new.deleted_by := auth.uid();
  elsif new.deleted_at is null then
    new.deleted_by := null;
  end if;
  return new;
end $$;

drop trigger if exists presentations_deleted_by on public.presentations;
create trigger presentations_deleted_by before update of deleted_at on public.presentations for each row execute function public.stamp_deleted_by();
drop trigger if exists library_items_deleted_by on public.library_items;
create trigger library_items_deleted_by before update of deleted_at on public.library_items for each row execute function public.stamp_deleted_by();
drop trigger if exists chats_deleted_by on public.chats;
create trigger chats_deleted_by before update of deleted_at on public.chats for each row execute function public.stamp_deleted_by();

-- The everyday lists leave archived and deleted rows out.
create index if not exists presentations_live_idx on public.presentations (owner_id, updated_at desc) where deleted_at is null and archived_at is null;
create index if not exists library_items_live_idx on public.library_items (owner_id, updated_at desc) where deleted_at is null and archived_at is null;
create index if not exists chats_live_idx on public.chats (owner_id, updated_at desc) where deleted_at is null and archived_at is null;
