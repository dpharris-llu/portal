-- The Library (spec F-160 to F-163): each person's images, files and links
-- that aren't evidence, plus an LLU library of brand images and logos that
-- administrators add and everyone signed in can use. Files live in the
-- private "library" storage bucket: a person's under their own folder
-- (<user id>/...), the LLU library's under llu/. Links (including video,
-- which is by link only) have no file. An image used as evidence is kept in
-- the Body of Knowledge too, tied by source_id.

create table public.library_items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid default auth.uid() references auth.users(id) on delete cascade,
  scope text not null default 'personal' check (scope in ('personal', 'llu')),
  kind text not null check (kind in ('image', 'file', 'link', 'video')),
  role text not null default 'illustration' check (role in ('illustration', 'evidence')),
  title text not null default '',
  tags text[] not null default '{}',
  url text,                      -- links and videos
  storage_path text,             -- files and images: the object's name in the library bucket
  mime text,
  size_bytes bigint,
  width integer,
  height integer,
  alt text not null default '',  -- what an image shows, for people who can't see it
  credit text not null default '',  -- owner, licence, or "my own"
  source_id uuid references public.sources(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((kind in ('link', 'video') and url is not null) or (kind in ('image', 'file') and storage_path is not null))
);
create index library_items_owner_idx on public.library_items (owner_id, updated_at desc);
create index library_items_scope_idx on public.library_items (scope) where scope = 'llu';

alter table public.library_items enable row level security;
create policy "read library" on public.library_items for select using (owner_id = (select auth.uid()) or scope = 'llu');
create policy "add to my library" on public.library_items for insert with check ((scope = 'personal' and owner_id = (select auth.uid())) or (scope = 'llu' and public.is_app_admin()));
create policy "change my library" on public.library_items for update using ((scope = 'personal' and owner_id = (select auth.uid())) or (scope = 'llu' and public.is_app_admin()))
  with check ((scope = 'personal' and owner_id = (select auth.uid())) or (scope = 'llu' and public.is_app_admin()));
create policy "remove from my library" on public.library_items for delete using ((scope = 'personal' and owner_id = (select auth.uid())) or (scope = 'llu' and public.is_app_admin()));
grant select, insert, update, delete on public.library_items to authenticated;
grant all on public.library_items to service_role;

-- The private bucket, 50 MB a file (the free plan's limit).
insert into storage.buckets (id, name, public, file_size_limit) values ('library', 'library', false, 52428800)
  on conflict (id) do update set public = false, file_size_limit = 52428800;

drop policy if exists "library: read mine and LLU's" on storage.objects;
drop policy if exists "library: add to my folder" on storage.objects;
drop policy if exists "library: change my folder" on storage.objects;
drop policy if exists "library: remove from my folder" on storage.objects;
create policy "library: read mine and LLU's" on storage.objects for select to authenticated
  using (bucket_id = 'library' and ((storage.foldername(name))[1] = (select auth.uid())::text or (storage.foldername(name))[1] = 'llu'));
create policy "library: add to my folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'library' and ((storage.foldername(name))[1] = (select auth.uid())::text or ((storage.foldername(name))[1] = 'llu' and public.is_app_admin())));
create policy "library: change my folder" on storage.objects for update to authenticated
  using (bucket_id = 'library' and ((storage.foldername(name))[1] = (select auth.uid())::text or ((storage.foldername(name))[1] = 'llu' and public.is_app_admin())));
create policy "library: remove from my folder" on storage.objects for delete to authenticated
  using (bucket_id = 'library' and ((storage.foldername(name))[1] = (select auth.uid())::text or ((storage.foldername(name))[1] = 'llu' and public.is_app_admin())));
