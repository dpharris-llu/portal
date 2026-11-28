-- The ingestion engine (spec F-143 to F-147): read an author's body of work
-- and collected papers into the Body of Knowledge, propose topics from it,
-- and offer the statements they made in their own writing as their
-- assertions. Reading runs in the background through Anthropic's batch
-- processing; the review queue keeps its state, so a scholar can work through
-- a hundred papers over several days (design principle 3).
--
--   ingest_jobs: one ingestion (for example "My publications, 2010-2026")
--   ingest_items: each paper or file in it: its text, Claude's reading, and
--                 where it stands in review
--   to_explore: sources worth exploring: works cited by ingested writing, or
--               set aside, not yet read (F-146)
-- All rows are their owner's alone.

create table public.ingest_jobs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null default 'Ingestion',
  status text not null default 'collecting' check (status in ('collecting', 'reading', 'review', 'done', 'cancelled')),
  batch_id text,
  method text,
  estimate_usd numeric(12, 6),
  topics jsonb,                                   -- topics Claude proposed from the items, before the author accepts them
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index ingest_jobs_owner_idx on public.ingest_jobs (owner_id, updated_at desc);

create table public.ingest_items (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.ingest_jobs(id) on delete cascade,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null check (kind in ('own', 'collected')),          -- the author's own writing, or others' work they collected
  origin text not null check (origin in ('openalex', 'upload', 'library')),
  title text not null,
  citation text not null default '',
  short text not null default '',
  year text,
  ids jsonb not null default '{}'::jsonb,
  access text,
  pages jsonb,                                    -- the text read, as pages or sections, for checking quotes
  page_labels jsonb not null default '{}'::jsonb,
  referenced jsonb not null default '[]'::jsonb,  -- OpenAlex ids of the works it cites
  status text not null default 'waiting' check (status in ('waiting', 'no_text', 'reading', 'read', 'failed', 'kept', 'skipped')),
  reading jsonb,
  shared boolean not null default false,          -- a public text: its reading is shared and not charged to the person
  error text,
  source_id uuid references public.sources(id) on delete set null,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index ingest_items_job_idx on public.ingest_items (job_id, position);

create table public.to_explore (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  year text,
  ids jsonb not null default '{}'::jsonb,
  url text,
  came_from text not null default '',             -- "Cited by: Delgado et al., 2018"
  came_from_item uuid references public.ingest_items(id) on delete set null,
  status text not null default 'waiting' check (status in ('waiting', 'kept', 'dismissed')),
  created_at timestamptz not null default now()
);
create index to_explore_owner_idx on public.to_explore (owner_id, status, created_at desc);

alter table public.ingest_jobs enable row level security;
alter table public.ingest_items enable row level security;
alter table public.to_explore enable row level security;
create policy "own ingest jobs" on public.ingest_jobs for all using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "own ingest items" on public.ingest_items for all using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "own sources to explore" on public.to_explore for all using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
grant select, insert, update, delete on public.ingest_jobs, public.ingest_items, public.to_explore to authenticated;
grant all on public.ingest_jobs, public.ingest_items, public.to_explore to service_role;
