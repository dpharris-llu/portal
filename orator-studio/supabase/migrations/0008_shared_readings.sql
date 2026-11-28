-- Shared readings of public papers. A paper from the public databases
-- (PubMed, PubMed Central, OpenAlex, ClinicalTrials.gov) reads the same for
-- everyone, so Claude's reading of a given text is kept once and reused by
-- anyone who opens the same text. Keyed by a hash of the exact text and the
-- reading method (model and instructions), so a new method reads afresh.
-- Only Claude's proposed findings are shared: which facts a person keeps,
-- their annotations and assertions stay theirs. Uploaded files are never
-- shared. Written and read only by the server (service key); no access for
-- signed-in users directly.
--
-- Reading public papers is an institutional cost: those requests are marked
-- shared in ai_usage and don't count toward anyone's monthly limit.

create table if not exists public.shared_readings (
  key text primary key,
  method text not null,
  reading jsonb not null,
  title text,
  uses integer not null default 0,
  created_at timestamptz not null default now(),
  last_used_at timestamptz,
  replaced_reason text
);
alter table public.shared_readings enable row level security;
grant all on public.shared_readings to service_role;

alter table public.ai_usage add column if not exists shared boolean not null default false;
