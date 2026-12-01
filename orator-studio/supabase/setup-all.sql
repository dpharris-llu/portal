-- OratorStudio: the whole database, for pasting once into the Supabase SQL Editor.
-- Part 1 removes anything from an earlier setup (DELETES ALL APP DATA; signed-in users are kept).
-- Part 2 creates everything (migrations 0001 to 0028). Generated from supabase/reset.sql and supabase/migrations/.

-- ===== Part 1: reset.sql =====
-- OratorStudio: remove every table, function, policy and trigger the app
-- created, so setup-all.sql can rebuild from scratch. DELETES ALL APP DATA
-- (presentations, decks, live sessions). Signed-in users (auth.users) are kept.

drop trigger if exists on_auth_user_created on auth.users;
drop policy if exists "presenter listens to own host channel" on realtime.messages;
drop policy if exists "anyone listens to a room" on realtime.messages;
drop policy if exists "presenter publishes to own room" on realtime.messages;

drop table if exists
  public.assertion_facts, public.presentation_assertions, public.presentation_topics,
  public.observations, public.assertions, public.topic_sources, public.topic_relations,
  public.facts, public.sources, public.topics, public.members, public.comments,
  public.review_flags, public.search_runs, public.to_explore, public.ingest_items, public.ingest_jobs, public.data_connections, public.data_hosts, public.presentation_materials, public.library_items, public.outline_item_facts, public.outline_items, public.outline_sections,
  public.argument_ops, public.arguments,
  public.presentation_ops, public.presentations,
  public.deck_ops, public.decks,
  public.live_votes, public.live_questions, public.live_responses, public.live_devices, public.live_polls, public.live_sessions,
  public.ai_usage, public.invitations, public.app_admins, public.shared_readings,
  public.memberships, public.tenants
  cascade;

do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and (p.proname like 'live\_%' or p.proname in ('is_member', 'is_app_admin', 'topic_role', 'presentation_role', 'can_read_source', 'flag_dependents', 'on_fact_change', 'on_source_change', 'on_assertion_change', 'on_assertion_fact', 'handle_new_user', 'realtime_is_live_host', 'realtime_can_publish_room'))
  loop
    execute format('drop function if exists %s cascade', f.sig);
  end loop;
end;
$$;

drop type if exists public.member_role cascade;

-- ===== Part 2: migrations/0001_init.sql =====
-- OratorStudio schema, core (spec section 9, data model).
-- Multi-tenant from day one: every row carries tenant_id, and Row Level
-- Security limits access to members of that tenant. Standard Postgres only, to
-- keep a later move to Azure a migration rather than a rewrite.
--
-- The model (spec 1B, F-025): a presentation is what the author makes. It
-- owns its curation (topic, occasion, sources, facts, probes, message, points:
-- the outline) and its slides (decks). Both are changed only through
-- operations, kept in append-only logs, so history and undo are complete and
-- the current state can always be rebuilt from the log.

create table public.tenants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create type public.member_role as enum ('author', 'reviewer', 'approver', 'admin');

create table public.memberships (
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.member_role not null default 'author',
  created_at timestamptz not null default now(),
  primary key (tenant_id, user_id)
);

-- A presentation and its curation. `curation` is the current state (the app's
-- Argument object: topic, occasion, sources, facts, probes, outline); the log
-- in presentation_ops is the source of truth.
create table public.presentations (
  id text primary key,
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  title text not null default 'Untitled presentation',
  topic text not null default '',
  curation jsonb not null,
  version integer not null default 0,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index presentations_tenant_idx on public.presentations (tenant_id, updated_at desc);

create table public.presentation_ops (
  id text primary key,
  presentation_id text not null references public.presentations(id) on delete cascade,
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  seq bigint generated always as identity,
  author_kind text not null check (author_kind in ('human', 'ai')),
  author_id text not null,
  reason text,
  op jsonb not null,
  created_at timestamptz not null default now()
);
create index presentation_ops_idx on public.presentation_ops (presentation_id, seq);

-- Slides. A deck belongs to a presentation (drafted from its outline); an
-- imported or sample deck may have none yet.
create table public.decks (
  id text primary key,
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  presentation_id text references public.presentations(id) on delete cascade,
  title text not null default 'Untitled deck',
  snapshot jsonb not null,
  version integer not null default 0,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index decks_tenant_idx on public.decks (tenant_id, updated_at desc);
create index decks_presentation_idx on public.decks (presentation_id);

create table public.deck_ops (
  id text primary key,
  deck_id text not null references public.decks(id) on delete cascade,
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  seq bigint generated always as identity,
  author_kind text not null check (author_kind in ('human', 'ai')),
  author_id text not null,
  reason text,
  op jsonb not null,
  created_at timestamptz not null default now()
);
create index deck_ops_deck_idx on public.deck_ops (deck_id, seq);

-- Helper used by every policy. SECURITY DEFINER so it can read memberships
-- without recursive RLS checks; search_path pinned for safety.
create or replace function public.is_member(t uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.memberships m
    where m.tenant_id = t and m.user_id = (select auth.uid())
  );
$$;

alter table public.tenants enable row level security;
alter table public.memberships enable row level security;
alter table public.presentations enable row level security;
alter table public.presentation_ops enable row level security;
alter table public.decks enable row level security;
alter table public.deck_ops enable row level security;

create policy "members read their tenant" on public.tenants
  for select using (public.is_member(id));
create policy "members see memberships in their tenant" on public.memberships
  for select using (public.is_member(tenant_id));

create policy "members read presentations" on public.presentations
  for select using (public.is_member(tenant_id));
create policy "members create presentations" on public.presentations
  for insert with check (public.is_member(tenant_id) and created_by = (select auth.uid()));
create policy "members update presentations" on public.presentations
  for update using (public.is_member(tenant_id)) with check (public.is_member(tenant_id));
create policy "members delete presentations" on public.presentations
  for delete using (public.is_member(tenant_id));

create policy "members read decks" on public.decks
  for select using (public.is_member(tenant_id));
create policy "members create decks" on public.decks
  for insert with check (
    public.is_member(tenant_id) and created_by = (select auth.uid())
    and (presentation_id is null or exists (select 1 from public.presentations p where p.id = presentation_id and p.tenant_id = decks.tenant_id))
  );
create policy "members update decks" on public.decks
  for update using (public.is_member(tenant_id)) with check (
    public.is_member(tenant_id)
    and (presentation_id is null or exists (select 1 from public.presentations p where p.id = presentation_id and p.tenant_id = decks.tenant_id))
  );
create policy "members delete decks" on public.decks
  for delete using (public.is_member(tenant_id));

-- Logs are insert-only: no update or delete policy, so history cannot be rewritten.
create policy "members read presentation ops" on public.presentation_ops
  for select using (public.is_member(tenant_id));
create policy "members append presentation ops" on public.presentation_ops
  for insert with check (
    public.is_member(tenant_id)
    and exists (select 1 from public.presentations p where p.id = presentation_id and p.tenant_id = presentation_ops.tenant_id)
    and (author_kind = 'ai' or author_id = (select auth.uid())::text)
  );
create policy "members read deck ops" on public.deck_ops
  for select using (public.is_member(tenant_id));
create policy "members append deck ops" on public.deck_ops
  for insert with check (
    public.is_member(tenant_id)
    and exists (select 1 from public.decks d where d.id = deck_id and d.tenant_id = deck_ops.tenant_id)
    and (author_kind = 'ai' or author_id = (select auth.uid())::text)
  );

-- Version .3: each new user who signs in gets a personal tenant, so the app
-- works before LLU roles exist (Stage 1 replaces this).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  t uuid;
begin
  insert into public.tenants (name) values (coalesce(new.email, 'Personal')) returning id into t;
  insert into public.memberships (tenant_id, user_id, role) values (t, new.id, 'admin');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Users who already exist (for example after a reset) get their tenant now.
do $$
declare
  u record;
  t uuid;
begin
  for u in select id, email from auth.users where id not in (select user_id from public.memberships) loop
    insert into public.tenants (name) values (coalesce(u.email, 'Personal')) returning id into t;
    insert into public.memberships (tenant_id, user_id, role) values (t, u.id, 'admin');
  end loop;
end;
$$;

-- Table privileges. Supabase no longer grants these automatically to tables
-- made in the SQL Editor, and without them every request is refused before
-- Row Level Security runs. The grants open the tables to the policies above;
-- the policies still decide which rows each person sees. Logs get no update
-- or delete, so history stays append-only even at this level.
grant usage on schema public to anon, authenticated, service_role;
grant select on public.tenants, public.memberships to authenticated;
grant select, insert, update, delete on public.presentations, public.decks to authenticated;
grant select, insert on public.presentation_ops, public.deck_ops to authenticated;
grant all on public.tenants, public.memberships, public.presentations, public.presentation_ops, public.decks, public.deck_ops to service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;

-- ===== Part 2: migrations/0002_live.sql =====
-- Audience response sessions (spec 5A) stored in Postgres, so they work on
-- serverless hosting. Rows are written only through the functions below, which
-- the app's server calls with the service role; phones never touch these tables
-- directly. Live updates go out over Supabase Realtime (see 0003).

create table public.live_sessions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  host_user uuid not null references auth.users(id) on delete cascade,
  host_key_hash text not null,
  locked boolean not null default false,
  ended boolean not null default false,
  qa_open boolean not null default true,
  active_poll text,
  created_at timestamptz not null default now()
);

create table public.live_polls (
  session_id uuid not null references public.live_sessions(id) on delete cascade,
  block_id text not null,
  spec jsonb not null,
  open boolean not null default false,
  primary key (session_id, block_id)
);

create table public.live_devices (
  session_id uuid not null references public.live_sessions(id) on delete cascade,
  device text not null,
  joined_at timestamptz not null default now(),
  last_submit timestamptz not null default '-infinity',
  last_ask timestamptz not null default '-infinity',
  primary key (session_id, device)
);

-- One response per device per poll is the primary key (rule 3).
create table public.live_responses (
  session_id uuid not null,
  block_id text not null,
  device text not null,
  answer jsonb not null,
  status text check (status in ('pending', 'approved', 'rejected')),
  flagged boolean not null default false,
  at timestamptz not null default now(),
  primary key (session_id, block_id, device),
  foreign key (session_id, block_id) references public.live_polls(session_id, block_id) on delete cascade
);

create table public.live_questions (
  id text primary key,
  session_id uuid not null references public.live_sessions(id) on delete cascade,
  device text not null,
  text text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'dismissed', 'answered')),
  flagged boolean not null default false,
  at timestamptz not null default now()
);
create index live_questions_session_idx on public.live_questions (session_id);

create table public.live_votes (
  question_id text not null references public.live_questions(id) on delete cascade,
  device text not null,
  primary key (question_id, device)
);

-- No policies: only the service role (which bypasses RLS) can read or write.
alter table public.live_sessions enable row level security;
alter table public.live_polls enable row level security;
alter table public.live_devices enable row level security;
alter table public.live_responses enable row level security;
alter table public.live_questions enable row level security;
alter table public.live_votes enable row level security;

-- ---------------------------------------------------------------------------
-- Functions. Error messages match src/audience/model.ts so both stores behave alike.
-- ---------------------------------------------------------------------------

create function public.live_create(p_code text, p_host_user uuid, p_key_hash text)
returns uuid language plpgsql set search_path = '' as $$
declare v_id uuid;
begin
  delete from public.live_sessions where created_at < now() - interval '12 hours';
  insert into public.live_sessions (code, host_user, host_key_hash)
  values (p_code, p_host_user, p_key_hash) returning id into v_id;
  return v_id;
end $$;

create function public.live_meta(p_session uuid)
returns table (id uuid, code text, host_user uuid, host_key_hash text, ended boolean)
language sql stable set search_path = '' as $$
  select s.id, s.code, s.host_user, s.host_key_hash, s.ended from public.live_sessions s where s.id = p_session;
$$;

create function public.live_join(p_code text, p_device text, p_max integer)
returns jsonb language plpgsql set search_path = '' as $$
declare s public.live_sessions;
begin
  select * into s from public.live_sessions where code = p_code;
  if not found then return jsonb_build_object('error', 'No session with that code.', 'status', 404); end if;
  if s.ended then return jsonb_build_object('error', 'This session has ended.', 'status', 410); end if;
  if exists (select 1 from public.live_devices d where d.session_id = s.id and d.device = p_device) then
    return jsonb_build_object('session_id', s.id);
  end if;
  if s.locked then return jsonb_build_object('error', 'The presenter has locked this room.', 'status', 403); end if;
  if (select count(*) from public.live_devices d where d.session_id = s.id) >= p_max then
    return jsonb_build_object('error', 'This session is full.', 'status', 403);
  end if;
  insert into public.live_devices (session_id, device) values (s.id, p_device) on conflict do nothing;
  return jsonb_build_object('session_id', s.id);
end $$;

-- The open poll's spec, so the server can validate an answer before storing it.
create function public.live_active_poll(p_session uuid)
returns jsonb language sql stable set search_path = '' as $$
  select p.spec from public.live_sessions s
  join public.live_polls p on p.session_id = s.id and p.block_id = s.active_poll
  where s.id = p_session and p.open and not s.ended;
$$;

create function public.live_respond(
  p_session uuid, p_device text, p_block text, p_answer jsonb, p_is_text boolean, p_flagged boolean, p_interval_ms integer
) returns text language plpgsql set search_path = '' as $$
begin
  if not exists (select 1 from public.live_devices where session_id = p_session and device = p_device) then
    return 'Join the session first.';
  end if;
  if exists (select 1 from public.live_sessions where id = p_session and ended) then
    return 'This session has ended.';
  end if;
  if not exists (
    select 1 from public.live_sessions s join public.live_polls p on p.session_id = s.id and p.block_id = s.active_poll
    where s.id = p_session and s.active_poll = p_block and p.open
  ) then
    return 'This poll is closed.';
  end if;
  if exists (select 1 from public.live_responses where session_id = p_session and block_id = p_block and device = p_device) then
    return 'You have already responded to this poll.';
  end if;
  update public.live_devices set last_submit = now()
  where session_id = p_session and device = p_device and last_submit <= now() - make_interval(secs => p_interval_ms / 1000.0);
  if not found then return 'Slow down a moment, then try again.'; end if;
  insert into public.live_responses (session_id, block_id, device, answer, status, flagged)
  values (p_session, p_block, p_device, p_answer, case when p_is_text then 'pending' end, p_flagged)
  on conflict do nothing;
  if not found then return 'You have already responded to this poll.'; end if;
  return null;
end $$;

create function public.live_ask(
  p_session uuid, p_device text, p_id text, p_text text, p_flagged boolean, p_interval_ms integer
) returns text language plpgsql set search_path = '' as $$
declare s public.live_sessions;
begin
  if not exists (select 1 from public.live_devices where session_id = p_session and device = p_device) then
    return 'Join the session first.';
  end if;
  select * into s from public.live_sessions where id = p_session;
  if s.ended then return 'This session has ended.'; end if;
  if not s.qa_open then return 'Questions are closed right now.'; end if;
  update public.live_devices set last_ask = now()
  where session_id = p_session and device = p_device and last_ask <= now() - make_interval(secs => p_interval_ms / 1000.0);
  if not found then return 'You can ask another question in a few seconds.'; end if;
  insert into public.live_questions (id, session_id, device, text, flagged) values (p_id, p_session, p_device, p_text, p_flagged);
  return null;
end $$;

create function public.live_vote(p_session uuid, p_device text, p_question text)
returns text language plpgsql set search_path = '' as $$
declare q public.live_questions;
begin
  if not exists (select 1 from public.live_devices where session_id = p_session and device = p_device) then
    return 'Join the session first.';
  end if;
  select * into q from public.live_questions where id = p_question and session_id = p_session;
  if not found or q.status <> 'approved' then return 'That question is not open for votes.'; end if;
  if q.device = p_device then return 'You cannot vote for your own question.'; end if;
  delete from public.live_votes where question_id = p_question and device = p_device;
  if not found then
    insert into public.live_votes (question_id, device) values (p_question, p_device) on conflict do nothing;
  end if;
  return null;
end $$;

-- Reopening the same poll keeps its responses; a changed poll starts fresh.
create function public.live_open_poll(p_session uuid, p_spec jsonb)
returns void language plpgsql set search_path = '' as $$
declare v_block text := p_spec->>'blockId'; v_old jsonb;
begin
  select spec into v_old from public.live_polls where session_id = p_session and block_id = v_block;
  if not found then
    insert into public.live_polls (session_id, block_id, spec, open) values (p_session, v_block, p_spec, true);
  elsif v_old is distinct from p_spec then
    delete from public.live_responses where session_id = p_session and block_id = v_block;
    update public.live_polls set spec = p_spec, open = true where session_id = p_session and block_id = v_block;
  else
    update public.live_polls set open = true where session_id = p_session and block_id = v_block;
  end if;
  update public.live_polls set open = false where session_id = p_session and block_id <> v_block;
  update public.live_sessions set active_poll = v_block where id = p_session;
end $$;

create function public.live_close_poll(p_session uuid)
returns void language plpgsql set search_path = '' as $$
begin
  update public.live_polls p set open = false from public.live_sessions s
  where s.id = p_session and p.session_id = s.id and p.block_id = s.active_poll;
  update public.live_sessions set active_poll = null where id = p_session;
end $$;

create function public.live_moderate_question(p_session uuid, p_question text, p_status text)
returns text language plpgsql set search_path = '' as $$
begin
  update public.live_questions set status = p_status where id = p_question and session_id = p_session;
  if not found then return 'No such question.'; end if;
  return null;
end $$;

create function public.live_moderate_text(p_session uuid, p_block text, p_device text, p_status text)
returns text language plpgsql set search_path = '' as $$
begin
  update public.live_responses set status = p_status
  where session_id = p_session and block_id = p_block and device = p_device and status is not null;
  if not found then return 'No such response.'; end if;
  return null;
end $$;

create function public.live_approve_unflagged(p_session uuid, p_block text)
returns integer language plpgsql set search_path = '' as $$
declare n integer;
begin
  update public.live_responses set status = 'approved'
  where session_id = p_session and block_id = p_block and status = 'pending' and not flagged;
  get diagnostics n = row_count;
  return n;
end $$;

create function public.live_set(p_session uuid, p_locked boolean default null, p_qa_open boolean default null, p_ended boolean default null)
returns void language plpgsql set search_path = '' as $$
begin
  if p_ended then perform public.live_close_poll(p_session); end if;
  update public.live_sessions set
    locked = coalesce(p_locked, locked),
    qa_open = coalesce(p_qa_open, qa_open),
    ended = coalesce(p_ended, ended)
  where id = p_session;
end $$;

-- Everything about one session, for building the presenter and phone views.
create function public.live_snapshot(p_session uuid)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'session', jsonb_build_object(
      'id', s.id, 'code', s.code, 'locked', s.locked, 'ended', s.ended, 'qa_open', s.qa_open,
      'active_poll', s.active_poll, 'created_at', s.created_at),
    'polls', coalesce((select jsonb_agg(jsonb_build_object('block_id', p.block_id, 'spec', p.spec, 'open', p.open))
      from public.live_polls p where p.session_id = s.id), '[]'::jsonb),
    'responses', coalesce((select jsonb_agg(jsonb_build_object('block_id', r.block_id, 'device', r.device, 'answer', r.answer,
      'status', r.status, 'flagged', r.flagged, 'at', (extract(epoch from r.at) * 1000)::bigint))
      from public.live_responses r where r.session_id = s.id), '[]'::jsonb),
    'questions', coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'device', q.device, 'text', q.text, 'status', q.status,
      'flagged', q.flagged, 'at', (extract(epoch from q.at) * 1000)::bigint,
      'votes', coalesce((select jsonb_agg(v.device) from public.live_votes v where v.question_id = q.id), '[]'::jsonb))
      order by q.at) from public.live_questions q where q.session_id = s.id), '[]'::jsonb),
    'devices', coalesce((select jsonb_agg(d.device) from public.live_devices d where d.session_id = s.id), '[]'::jsonb)
  )
  from public.live_sessions s where s.id = p_session;
$$;

-- Only the server (service role) may call these.
do $$
declare f record;
begin
  for f in select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname like 'live\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.sig);
    execute format('grant execute on function %s to service_role', f.sig);
  end loop;
end $$;

-- The functions above run as the caller (the server's service role), so that
-- role needs the tables. Phones and signed-in users get nothing here: they go
-- through the server.
grant all on public.live_sessions, public.live_polls, public.live_devices, public.live_responses, public.live_questions, public.live_votes to service_role;
grant usage, select on all sequences in schema public to service_role;

-- ===== Part 2: migrations/0003_live_realtime.sql =====
-- Realtime Authorization for audience sessions (private broadcast channels).
--
--   live-host:<session id>  The server pings the presenter here when anything changes.
--                           Only the session's presenter may listen.
--   live-room:<join code>   The presenter publishes the public room view (open poll,
--                           approved questions) here. Anyone may listen, since the code
--                           is shown on screen; only the presenter may publish.
--
-- In the Supabase dashboard, turn off "Allow public access" under Realtime settings
-- so that only private channels are allowed.

-- live_sessions is closed to clients, so the checks run as security definer
-- and reveal nothing beyond yes or no for the caller's own sessions.
create function public.realtime_is_live_host(p_topic text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.live_sessions s
    where 'live-host:' || s.id::text = p_topic and s.host_user = (select auth.uid())
  );
$$;

create function public.realtime_can_publish_room(p_topic text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.live_sessions s
    where 'live-room:' || s.code = p_topic and s.host_user = (select auth.uid()) and not s.ended
  );
$$;

revoke all on function public.realtime_is_live_host(text) from public, anon;
revoke all on function public.realtime_can_publish_room(text) from public, anon;
grant execute on function public.realtime_is_live_host(text) to authenticated;
grant execute on function public.realtime_can_publish_room(text) to authenticated;

create policy "presenter listens to own host channel" on realtime.messages
  for select to authenticated
  using (realtime.messages.extension = 'broadcast' and public.realtime_is_live_host((select realtime.topic())));

create policy "anyone listens to a room" on realtime.messages
  for select to anon, authenticated
  using (realtime.messages.extension = 'broadcast' and (select realtime.topic()) like 'live-room:%');

create policy "presenter publishes to own room" on realtime.messages
  for insert to authenticated
  with check (realtime.messages.extension = 'broadcast' and public.realtime_can_publish_room((select realtime.topic())));

-- ===== Part 2: migrations/0004_ai_usage.sql =====
-- Claude usage and cost, one row per request the server makes (spec F-114).
-- Written only by the server with the service key, so nobody can change their
-- own record. Members read their tenant's rows. Safe to run on a database that
-- already has data: it only adds this table.

create table if not exists public.ai_usage (
  id bigint generated always as identity primary key,
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  -- Not a foreign key: the record outlives a deleted presentation.
  presentation_id text,
  task text not null,
  status text not null,
  requested_model text,
  served_model text,
  fell_back boolean not null default false,
  input_tokens integer not null default 0,
  output_tokens integer not null default 0,
  thinking_tokens integer,
  cache_read_tokens integer not null default 0,
  cache_write_tokens integer not null default 0,
  -- Estimate at list prices when recorded (src/ai/pricing.ts). The bill is the Claude Console.
  cost_usd numeric(12, 6),
  attempts jsonb not null default '[]'::jsonb,
  latency_ms integer,
  request_id text,
  error text,
  created_at timestamptz not null default now()
);
create index if not exists ai_usage_tenant_idx on public.ai_usage (tenant_id, created_at desc);
create index if not exists ai_usage_presentation_idx on public.ai_usage (presentation_id, created_at desc);

alter table public.ai_usage enable row level security;

drop policy if exists "members read usage" on public.ai_usage;
create policy "members read usage" on public.ai_usage
  for select using (public.is_member(tenant_id));

-- Read-only for people; insert-only for the server. No update or delete for anyone.
grant select on public.ai_usage to authenticated;
grant select, insert on public.ai_usage to service_role;
grant usage, select on all sequences in schema public to service_role;

-- ===== Part 2: migrations/0005_invites.sql =====
-- Invitations and administrators (spec F-126). OratorStudio is invite-only:
-- open sign-ups are off in Supabase, and an administrator invites people by
-- email. An invited person gets an account and their own private space (the
-- on_auth_user_created trigger in 0001), then signs in with a sign-in link.
-- Safe to run on a database that already has data: it only adds tables.

create table if not exists public.app_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  added_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.invitations (
  id bigint generated always as identity primary key,
  email text not null,
  user_id uuid references auth.users(id) on delete set null,
  invited_by uuid references auth.users(id) on delete set null,
  note text,
  created_at timestamptz not null default now()
);
create index if not exists invitations_email_idx on public.invitations (lower(email));

create or replace function public.is_app_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.app_admins a where a.user_id = (select auth.uid()));
$$;

alter table public.app_admins enable row level security;
alter table public.invitations enable row level security;

-- Administrators can read both lists; everyone can see whether they are one.
-- All changes go through the server (service key), which checks the caller is an administrator.
drop policy if exists "admins read admins" on public.app_admins;
create policy "admins read admins" on public.app_admins
  for select using (public.is_app_admin() or user_id = (select auth.uid()));
drop policy if exists "admins read invitations" on public.invitations;
create policy "admins read invitations" on public.invitations
  for select using (public.is_app_admin());

grant select on public.app_admins, public.invitations to authenticated;
grant all on public.app_admins, public.invitations to service_role;
grant usage, select on all sequences in schema public to service_role;
grant execute on function public.is_app_admin() to authenticated, service_role;

-- ===== Part 2: migrations/0006_knowledge.sql =====
-- The knowledge model (spec section 5, F-130 to F-147). Starts fresh (F-141):
-- the earlier presentation workspace (presentations, presentation_ops) and
-- its decks are removed. Kept: tenants and memberships, ai_usage,
-- app_admins, invitations, and the live_* audience tables.
--
--   Body of Knowledge (personal):  sources ─has─▶ facts
--   Topic Library:                 topics ─has─▶ observations, assertions
--   Assertions ◀─assertion_facts─▶ facts  (supports / qualifies / contradicts)
--   Presentations (purpose, audience) ─▶ a series of topics ─▶ chosen assertions
--
-- Access: a person's sources and facts are theirs; a source made public can be
-- read (and copied) by anyone signed in, and sources linked to a topic can be
-- read by the topic's collaborators and viewers. Topics and presentations have
-- an owner, collaborators (who can add) and viewers (read only). Nobody edits
-- another person's assertion.

drop table if exists public.presentation_ops, public.deck_ops, public.decks, public.presentations cascade;

-- ---------- Body of Knowledge ----------

create table public.sources (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null check (kind in ('paper', 'report', 'trial', 'statistic', 'scripture', 'document', 'data', 'web', 'own_writing', 'own_knowledge')),
  title text not null,
  citation text not null default '',
  short text not null default '',
  url text,
  year text,
  design text,                                      -- study design, for example "randomized controlled trial"
  sample text,                                      -- who and how many, as reported
  origin text not null default 'yours' check (origin in ('yours', 'discovered', 'ingested', 'copied')),
  access text check (access in ('full text', 'abstract', 'registry record', 'typed', 'record')),
  ids jsonb not null default '{}'::jsonb,           -- doi, pmid, pmcid, openalex, nct, scripture version/reference
  page_labels jsonb not null default '{}'::jsonb,   -- section names for "pages" that are sections
  annotation text not null default '',
  annotation_by text check (annotation_by in ('author', 'claude')),
  is_public boolean not null default false,
  copied_from uuid references public.sources(id) on delete set null,
  fetched_at timestamptz,
  status text not null default 'active' check (status in ('active', 'discarded')),
  discard_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index sources_owner_idx on public.sources (owner_id, updated_at desc);
create index sources_public_idx on public.sources (is_public) where is_public;

create table public.facts (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references public.sources(id) on delete cascade,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null default 'finding' check (kind in ('finding', 'limitation', 'figure', 'note', 'scripture', 'statement')),
  text text not null,
  quote text,
  page integer,
  checked boolean not null default false,
  status text not null default 'active' check (status in ('active', 'discarded')),
  discard_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index facts_source_idx on public.facts (source_id);
create index facts_owner_idx on public.facts (owner_id);

-- ---------- Topic Library ----------

create table public.topics (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  description text not null default '',
  keywords text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index topics_owner_idx on public.topics (owner_id, updated_at desc);
create index topics_keywords_idx on public.topics using gin (keywords);

create table public.topic_relations (
  topic_id uuid not null references public.topics(id) on delete cascade,
  related_id uuid not null references public.topics(id) on delete cascade,
  primary key (topic_id, related_id),
  check (topic_id <> related_id)
);

create table public.topic_sources (
  topic_id uuid not null references public.topics(id) on delete cascade,
  source_id uuid not null references public.sources(id) on delete cascade,
  note text not null default '',                     -- why this source matters to this topic
  linked_by text not null default 'author' check (linked_by in ('author', 'auto', 'claude')),
  created_at timestamptz not null default now(),
  primary key (topic_id, source_id)
);
create index topic_sources_source_idx on public.topic_sources (source_id);

create table public.observations (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.topics(id) on delete cascade,
  made_by text not null check (made_by in ('author', 'claude')),
  author_id uuid not null default auth.uid() references auth.users(id) on delete cascade, -- who wrote it, or asked Claude
  text text not null,
  general_knowledge text,                            -- Claude's view from general knowledge, kept apart
  fact_ids uuid[] not null default '{}',
  question text,                                     -- the probe it answers, if any
  problems text[] not null default '{}',             -- what the app's checks found (citations, numbers)
  created_at timestamptz not null default now()
);
create index observations_topic_idx on public.observations (topic_id, created_at desc);

create table public.assertions (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.topics(id) on delete cascade,
  author_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  text text not null,
  origin text not null default 'typed' check (origin in ('typed', 'from_observation', 'own_writing')),
  observation_id uuid references public.observations(id) on delete set null,
  own_fact_id uuid references public.facts(id) on delete set null,   -- the author's own words, for origin own_writing
  builds_on uuid references public.assertions(id) on delete set null, -- an enhanced assertion
  still_held boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index assertions_topic_idx on public.assertions (topic_id, created_at);

create table public.assertion_facts (
  assertion_id uuid not null references public.assertions(id) on delete cascade,
  fact_id uuid not null references public.facts(id) on delete cascade,
  role text not null default 'supports' check (role in ('supports', 'qualifies', 'contradicts')),
  note text not null default '',
  created_at timestamptz not null default now(),
  primary key (assertion_id, fact_id)
);
create index assertion_facts_fact_idx on public.assertion_facts (fact_id);

-- ---------- Presentations ----------

create table public.presentations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null default 'Untitled presentation',
  purpose text not null default '',
  audience text not null default '',
  minutes integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index presentations_owner_idx on public.presentations (owner_id, updated_at desc);

create table public.presentation_topics (
  presentation_id uuid not null references public.presentations(id) on delete cascade,
  topic_id uuid not null references public.topics(id) on delete cascade,
  position integer not null,
  primary key (presentation_id, topic_id)
);

create table public.presentation_assertions (
  presentation_id uuid not null references public.presentations(id) on delete cascade,
  assertion_id uuid not null references public.assertions(id) on delete cascade,
  topic_id uuid not null references public.topics(id) on delete cascade,
  position integer not null,
  primary key (presentation_id, assertion_id)
);

-- Slides: a deck belongs to a presentation; its edits are an append-only log, as before.
create table public.decks (
  id text primary key,
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  presentation_id uuid references public.presentations(id) on delete cascade,
  title text not null default 'Untitled deck',
  snapshot jsonb not null,
  version integer not null default 0,
  created_by uuid references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index decks_tenant_idx on public.decks (tenant_id, updated_at desc);
create index decks_presentation_idx on public.decks (presentation_id);

create table public.deck_ops (
  id text primary key,
  deck_id text not null references public.decks(id) on delete cascade,
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  seq bigint generated always as identity,
  author_kind text not null check (author_kind in ('human', 'ai')),
  author_id text not null,
  reason text,
  op jsonb not null,
  created_at timestamptz not null default now()
);
create index deck_ops_deck_idx on public.deck_ops (deck_id, seq);

-- ---------- People on topics and presentations ----------

create table public.members (
  object_type text not null check (object_type in ('topic', 'presentation')),
  object_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('collaborator', 'viewer')),
  added_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  primary key (object_type, object_id, user_id)
);
create index members_user_idx on public.members (user_id);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  object_type text not null check (object_type in ('assertion', 'topic', 'presentation')),
  object_id uuid not null,
  author_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  text text not null,
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);
create index comments_object_idx on public.comments (object_type, object_id, created_at);

-- ---------- Review flags (F-138) ----------

create table public.review_flags (
  id uuid primary key default gen_random_uuid(),
  object_type text not null check (object_type in ('assertion', 'presentation')),
  object_id uuid not null,
  reason text not null,
  cause_type text check (cause_type in ('fact', 'source', 'assertion')),
  cause_id uuid,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);
create index review_flags_object_idx on public.review_flags (object_type, object_id) where resolved_at is null;

-- Discover runs, kept as the search record.
create table public.search_runs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  topic_id uuid references public.topics(id) on delete set null,
  record jsonb not null,
  created_at timestamptz not null default now()
);
create index search_runs_owner_idx on public.search_runs (owner_id, created_at desc);

-- ---------- Who may see and do what ----------

create or replace function public.topic_role(t uuid)
returns text language sql stable security definer set search_path = '' as $$
  select case
    when exists (select 1 from public.topics x where x.id = t and x.owner_id = (select auth.uid())) then 'owner'
    else (select m.role from public.members m where m.object_type = 'topic' and m.object_id = t and m.user_id = (select auth.uid()))
  end;
$$;

create or replace function public.presentation_role(p uuid)
returns text language sql stable security definer set search_path = '' as $$
  select case
    when exists (select 1 from public.presentations x where x.id = p and x.owner_id = (select auth.uid())) then 'owner'
    else (select m.role from public.members m where m.object_type = 'presentation' and m.object_id = p and m.user_id = (select auth.uid()))
  end;
$$;

-- A source is readable by its owner, by anyone if public, and by people on a topic it is linked to.
create or replace function public.can_read_source(s uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.sources x where x.id = s and (x.owner_id = (select auth.uid()) or x.is_public)
  ) or exists (
    select 1 from public.topic_sources ts where ts.source_id = s and public.topic_role(ts.topic_id) is not null
  );
$$;

alter table public.sources enable row level security;
alter table public.facts enable row level security;
alter table public.topics enable row level security;
alter table public.topic_relations enable row level security;
alter table public.topic_sources enable row level security;
alter table public.observations enable row level security;
alter table public.assertions enable row level security;
alter table public.assertion_facts enable row level security;
alter table public.presentations enable row level security;
alter table public.presentation_topics enable row level security;
alter table public.presentation_assertions enable row level security;
alter table public.decks enable row level security;
alter table public.deck_ops enable row level security;
alter table public.members enable row level security;
alter table public.comments enable row level security;
alter table public.review_flags enable row level security;
alter table public.search_runs enable row level security;

create policy "read sources" on public.sources for select using (public.can_read_source(id));
create policy "own sources" on public.sources for insert with check (owner_id = (select auth.uid()));
create policy "edit own sources" on public.sources for update using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "delete own sources" on public.sources for delete using (owner_id = (select auth.uid()));

create policy "read facts" on public.facts for select using (public.can_read_source(source_id));
create policy "own facts" on public.facts for insert with check (owner_id = (select auth.uid()) and exists (select 1 from public.sources s where s.id = source_id and s.owner_id = (select auth.uid())));
create policy "edit own facts" on public.facts for update using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "delete own facts" on public.facts for delete using (owner_id = (select auth.uid()));

create policy "read topics" on public.topics for select using (public.topic_role(id) is not null);
create policy "own topics" on public.topics for insert with check (owner_id = (select auth.uid()));
create policy "edit topics" on public.topics for update using (public.topic_role(id) in ('owner', 'collaborator')) with check (public.topic_role(id) in ('owner', 'collaborator'));
create policy "delete own topics" on public.topics for delete using (owner_id = (select auth.uid()));

create policy "read topic relations" on public.topic_relations for select using (public.topic_role(topic_id) is not null);
create policy "relate topics" on public.topic_relations for all using (public.topic_role(topic_id) in ('owner', 'collaborator')) with check (public.topic_role(topic_id) in ('owner', 'collaborator'));

create policy "read topic sources" on public.topic_sources for select using (public.topic_role(topic_id) is not null);
create policy "link sources" on public.topic_sources for insert with check (public.topic_role(topic_id) in ('owner', 'collaborator') and exists (select 1 from public.sources s where s.id = source_id and s.owner_id = (select auth.uid())));
create policy "edit topic source notes" on public.topic_sources for update using (public.topic_role(topic_id) in ('owner', 'collaborator'));
create policy "unlink sources" on public.topic_sources for delete using (public.topic_role(topic_id) in ('owner', 'collaborator'));

create policy "read observations" on public.observations for select using (public.topic_role(topic_id) is not null);
create policy "add observations" on public.observations for insert with check (author_id = (select auth.uid()) and public.topic_role(topic_id) in ('owner', 'collaborator'));
create policy "delete own observations" on public.observations for delete using (author_id = (select auth.uid()));

create policy "read assertions" on public.assertions for select using (public.topic_role(topic_id) is not null);
create policy "add assertions" on public.assertions for insert with check (author_id = (select auth.uid()) and public.topic_role(topic_id) in ('owner', 'collaborator'));
create policy "edit own assertions" on public.assertions for update using (author_id = (select auth.uid())) with check (author_id = (select auth.uid()));
create policy "delete own assertions" on public.assertions for delete using (author_id = (select auth.uid()));

create policy "read assertion facts" on public.assertion_facts for select using (exists (select 1 from public.assertions a where a.id = assertion_id and public.topic_role(a.topic_id) is not null));
create policy "link own assertions" on public.assertion_facts for all
  using (exists (select 1 from public.assertions a where a.id = assertion_id and a.author_id = (select auth.uid())))
  with check (exists (select 1 from public.assertions a where a.id = assertion_id and a.author_id = (select auth.uid())) and public.can_read_source((select f.source_id from public.facts f where f.id = fact_id)));

create policy "read presentations" on public.presentations for select using (public.presentation_role(id) is not null);
create policy "own presentations" on public.presentations for insert with check (owner_id = (select auth.uid()));
create policy "edit presentations" on public.presentations for update using (public.presentation_role(id) in ('owner', 'collaborator'));
create policy "delete own presentations" on public.presentations for delete using (owner_id = (select auth.uid()));

create policy "read presentation topics" on public.presentation_topics for select using (public.presentation_role(presentation_id) is not null);
create policy "arrange presentation topics" on public.presentation_topics for all using (public.presentation_role(presentation_id) in ('owner', 'collaborator')) with check (public.presentation_role(presentation_id) in ('owner', 'collaborator') and public.topic_role(topic_id) is not null);
create policy "read presentation assertions" on public.presentation_assertions for select using (public.presentation_role(presentation_id) is not null);
create policy "arrange presentation assertions" on public.presentation_assertions for all using (public.presentation_role(presentation_id) in ('owner', 'collaborator')) with check (public.presentation_role(presentation_id) in ('owner', 'collaborator') and public.topic_role(topic_id) is not null);

create policy "members read decks" on public.decks for select using (public.is_member(tenant_id));
create policy "members create decks" on public.decks for insert with check (public.is_member(tenant_id) and created_by = (select auth.uid()));
create policy "members update decks" on public.decks for update using (public.is_member(tenant_id)) with check (public.is_member(tenant_id));
create policy "members delete decks" on public.decks for delete using (public.is_member(tenant_id));
create policy "members read deck ops" on public.deck_ops for select using (public.is_member(tenant_id));
create policy "members append deck ops" on public.deck_ops for insert with check (
  public.is_member(tenant_id)
  and exists (select 1 from public.decks d where d.id = deck_id and d.tenant_id = deck_ops.tenant_id)
  and (author_kind = 'ai' or author_id = (select auth.uid())::text)
);

create policy "read members" on public.members for select using (
  user_id = (select auth.uid())
  or (object_type = 'topic' and public.topic_role(object_id) is not null)
  or (object_type = 'presentation' and public.presentation_role(object_id) is not null)
);
create policy "owners manage members" on public.members for all using (
  (object_type = 'topic' and public.topic_role(object_id) = 'owner') or (object_type = 'presentation' and public.presentation_role(object_id) = 'owner')
) with check (
  (object_type = 'topic' and public.topic_role(object_id) = 'owner') or (object_type = 'presentation' and public.presentation_role(object_id) = 'owner')
);

create policy "read comments" on public.comments for select using (
  (object_type = 'assertion' and exists (select 1 from public.assertions a where a.id = object_id and public.topic_role(a.topic_id) is not null))
  or (object_type = 'topic' and public.topic_role(object_id) is not null)
  or (object_type = 'presentation' and public.presentation_role(object_id) is not null)
);
create policy "add comments" on public.comments for insert with check (author_id = (select auth.uid()));
create policy "resolve comments" on public.comments for update using (
  author_id = (select auth.uid())
  or (object_type = 'assertion' and exists (select 1 from public.assertions a where a.id = object_id and a.author_id = (select auth.uid())))
);

create policy "read review flags" on public.review_flags for select using (
  (object_type = 'assertion' and exists (select 1 from public.assertions a where a.id = object_id and public.topic_role(a.topic_id) is not null))
  or (object_type = 'presentation' and public.presentation_role(object_id) is not null)
);
create policy "resolve review flags" on public.review_flags for update using (
  (object_type = 'assertion' and exists (select 1 from public.assertions a where a.id = object_id and a.author_id = (select auth.uid())))
  or (object_type = 'presentation' and public.presentation_role(object_id) in ('owner', 'collaborator'))
);

create policy "own search runs" on public.search_runs for all using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

-- ---------- Review flags raised by the database (F-138) ----------
-- When a fact or source is discarded or its text changes, every assertion
-- linked to it is flagged, and every presentation using those assertions.

create or replace function public.flag_dependents(fact_ids uuid[], why text, cause_type text, cause uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  insert into public.review_flags (object_type, object_id, reason, cause_type, cause_id)
  select distinct 'assertion', af.assertion_id, why, cause_type, cause
  from public.assertion_facts af where af.fact_id = any(fact_ids);
  insert into public.review_flags (object_type, object_id, reason, cause_type, cause_id)
  select distinct 'presentation', pa.presentation_id, why, cause_type, cause
  from public.assertion_facts af join public.presentation_assertions pa on pa.assertion_id = af.assertion_id
  where af.fact_id = any(fact_ids);
end;
$$;

create or replace function public.on_fact_change()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'discarded' and old.status <> 'discarded' then
    perform public.flag_dependents(array[new.id], 'A fact it relies on was discarded: ' || coalesce(new.discard_reason, ''), 'fact', new.id);
  elsif new.text is distinct from old.text or new.quote is distinct from old.quote then
    perform public.flag_dependents(array[new.id], 'A fact it relies on changed.', 'fact', new.id);
  end if;
  new.updated_at := now();
  return new;
end;
$$;
create trigger facts_changed before update on public.facts for each row execute function public.on_fact_change();

create or replace function public.on_source_change()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'discarded' and old.status <> 'discarded' then
    perform public.flag_dependents(array(select f.id from public.facts f where f.source_id = new.id), 'A source it relies on was discarded: ' || coalesce(new.discard_reason, ''), 'source', new.id);
  end if;
  new.updated_at := now();
  return new;
end;
$$;
create trigger sources_changed before update on public.sources for each row execute function public.on_source_change();

-- When an assertion changes, the presentations using it are flagged.
create or replace function public.on_assertion_change()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.text is distinct from old.text or new.still_held is distinct from old.still_held then
    insert into public.review_flags (object_type, object_id, reason, cause_type, cause_id)
    select distinct 'presentation', pa.presentation_id, 'An assertion it uses was revised.', 'assertion', new.id
    from public.presentation_assertions pa where pa.assertion_id = new.id;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
create trigger assertions_changed before update on public.assertions for each row execute function public.on_assertion_change();

-- Citing a fact links its source to the assertion's topic (F-140).
create or replace function public.on_assertion_fact()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.topic_sources (topic_id, source_id, linked_by)
  select a.topic_id, f.source_id, 'auto' from public.assertions a, public.facts f
  where a.id = new.assertion_id and f.id = new.fact_id
  on conflict do nothing;
  return new;
end;
$$;
create trigger assertion_fact_links_source after insert on public.assertion_facts for each row execute function public.on_assertion_fact();

-- ---------- Privileges ----------
grant select, insert, update, delete on
  public.sources, public.facts, public.topics, public.topic_relations, public.topic_sources,
  public.observations, public.assertions, public.assertion_facts,
  public.presentations, public.presentation_topics, public.presentation_assertions,
  public.decks, public.members, public.comments, public.search_runs
  to authenticated;
grant select, insert on public.deck_ops to authenticated;
grant select, update on public.review_flags to authenticated;
grant all on
  public.sources, public.facts, public.topics, public.topic_relations, public.topic_sources,
  public.observations, public.assertions, public.assertion_facts,
  public.presentations, public.presentation_topics, public.presentation_assertions,
  public.decks, public.deck_ops, public.members, public.comments, public.review_flags, public.search_runs
  to service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;
grant execute on function public.topic_role(uuid), public.presentation_role(uuid), public.can_read_source(uuid) to authenticated, service_role;

-- ===== Part 2: migrations/0007_knowledge_read_rules.sql =====
-- Fix (0006): saving a source, topic or presentation failed with "new row
-- violates row-level security policy". The app saves a row and asks for it
-- back in the same statement (INSERT ... RETURNING). The read rules checked
-- ownership by querying the same table through a function, which can't see
-- the row being inserted, so the row couldn't be returned. The read rules now
-- check the row's own columns first, which works for a new row.

drop policy if exists "read sources" on public.sources;
create policy "read sources" on public.sources for select using (
  owner_id = (select auth.uid())
  or is_public
  or exists (select 1 from public.topic_sources ts where ts.source_id = id and public.topic_role(ts.topic_id) is not null)
);

drop policy if exists "read topics" on public.topics;
create policy "read topics" on public.topics for select using (
  owner_id = (select auth.uid())
  or exists (select 1 from public.members m where m.object_type = 'topic' and m.object_id = id and m.user_id = (select auth.uid()))
);

drop policy if exists "read presentations" on public.presentations;
create policy "read presentations" on public.presentations for select using (
  owner_id = (select auth.uid())
  or exists (select 1 from public.members m where m.object_type = 'presentation' and m.object_id = id and m.user_id = (select auth.uid()))
);

-- ===== Part 2: migrations/0008_shared_readings.sql =====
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

-- ===== Part 2: migrations/0009_ingestion.sql =====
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

-- ===== Part 2: migrations/0010_presentation_types.sql =====
-- Presentation details (spec F-148): what kind of talk it is, where and when
-- it is given, and its pace. The type shapes the outline Claude suggests and
-- the default pace (minutes per page); pace is null until the author sets
-- their own. Only adds columns: safe to run on a database with presentations.

alter table public.presentations
  add column if not exists kind text not null default 'lecture',
  add column if not exists event text not null default '',
  add column if not exists presented_on date,
  add column if not exists pace numeric(4, 2);

alter table public.presentations drop constraint if exists presentations_kind_check;
alter table public.presentations add constraint presentations_kind_check check (kind in ('lecture', 'conference', 'briefing', 'workshop'));
alter table public.presentations drop constraint if exists presentations_pace_check;
alter table public.presentations add constraint presentations_pace_check check (pace is null or (pace > 0 and pace <= 30));

-- ===== Part 2: migrations/0011_outline.sql =====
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

-- ===== Part 2: migrations/0012_outline_evidence.sql =====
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

-- ===== Part 2: migrations/0013_library.sql =====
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

-- ===== Part 2: migrations/0014_materials.sql =====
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

-- ===== Part 2: migrations/0015_material_links.sql =====
-- Lasting links to shared files (product owner, November 28, 2026): a shared
-- material gets its own OratorStudio link (/m/<token>) that works for as long
-- as it's shared. Opening it, the server checks the material is still shared
-- and hands over the file through a fresh short-lived private link, so the
-- file never becomes public. Unsharing clears the token: every copy of the
-- link stops working; sharing again issues a new one. Only the server reads
-- tokens to resolve links (with the service key); owners see their own.

alter table public.presentation_materials add column if not exists share_token text;
create unique index if not exists presentation_materials_share_token_idx on public.presentation_materials (share_token) where share_token is not null;

-- ===== Part 2: migrations/0016_live_data.sql =====
-- Live data (product owner, November 29, 2026): pages can show data from a
-- feed (a weather forecast first) and refresh it. Administrators alone set up
-- connections and approve the hosts they come from; everyone signed in can
-- use a connection on their pages. The server fetches only from approved
-- hosts, so it can't be used to fetch arbitrary addresses.

create table if not exists public.data_hosts (
  host text primary key check (host = lower(host) and host !~ '[/:@\s]'),
  added_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.data_connections (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid default auth.uid() references auth.users(id) on delete set null,
  name text not null,
  url text not null check (url ~ '^https://'),
  refresh_minutes integer not null default 15 check (refresh_minutes between 1 and 1440),
  -- Which list in the feed holds the points, and which fields give each point's time, label, value and line.
  mapping jsonb not null default '{}',
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.data_hosts enable row level security;
alter table public.data_connections enable row level security;

drop policy if exists "read data hosts" on public.data_hosts;
drop policy if exists "admins change data hosts" on public.data_hosts;
create policy "read data hosts" on public.data_hosts for select to authenticated using (true);
create policy "admins change data hosts" on public.data_hosts for all to authenticated using (public.is_app_admin()) with check (public.is_app_admin());

drop policy if exists "read data connections" on public.data_connections;
drop policy if exists "admins change data connections" on public.data_connections;
create policy "read data connections" on public.data_connections for select to authenticated using (true);
create policy "admins change data connections" on public.data_connections for all to authenticated using (public.is_app_admin()) with check (public.is_app_admin());

grant select, insert, update, delete on public.data_hosts, public.data_connections to authenticated;
grant all on public.data_hosts, public.data_connections to service_role;

-- ===== Part 2: migrations/0017_topics.sql =====
-- Topics as labels (product owner, November 28–29, 2026): a topic is a label,
-- not a container. Sources and outline items (assertions) carry several each.
-- A source also inherits the topics of the assertions its facts support; that
-- is worked out when read, not stored, so it can't drift.
--
-- The older topic containers (the topics table and its links) stay until
-- nothing reads them; their names are copied here as labels.

alter table public.sources add column if not exists topics text[] not null default '{}';
alter table public.outline_items add column if not exists topics text[] not null default '{}';
create index if not exists sources_topics_idx on public.sources using gin (topics);
create index if not exists outline_items_topics_idx on public.outline_items using gin (topics);

-- A source filed under a topic container gets that topic's name as a label.
update public.sources s
set topics = (
  select array(select distinct x from unnest(s.topics || array_agg(trim(t.name))) as x where x <> '' order by x)
  from public.topic_sources ts join public.topics t on t.id = ts.topic_id
  where ts.source_id = s.id
)
where exists (select 1 from public.topic_sources ts where ts.source_id = s.id);

-- An outline item saved to a topic (through its section or its assertion) gets
-- that topic's name. Those links (outline_sections.topic_id and
-- outline_items.assertion_id, from the end of 0012) may not exist in every
-- database; when they don't, nothing was ever saved that way, so this is skipped.
do $$
begin
  if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'outline_sections' and column_name = 'topic_id')
     and exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'outline_items' and column_name = 'assertion_id') then
    execute $q$
      update public.outline_items i
      set topics = (
        select array(select distinct x from unnest(i.topics || array_agg(trim(t.name))) as x where x <> '' order by x)
        from public.topics t
        where t.id in (
          select sec.topic_id from public.outline_sections sec where sec.id = i.section_id and sec.topic_id is not null
          union
          select a.topic_id from public.assertions a where a.id = i.assertion_id
        )
      )
      where exists (select 1 from public.outline_sections sec where sec.id = i.section_id and sec.topic_id is not null)
         or i.assertion_id is not null
    $q$;
  end if;
end $$;

-- ===== Part 2: migrations/0018_fact_topics.sql =====
-- Topics belong to sources and facts, not assertions (product owner,
-- November 30, 2026: copying an assertion's topics onto every source behind
-- it was too aggressive). A source shows its own topics and those of its
-- facts; an assertion shows the topics of the facts linked to it. Both are
-- worked out when read. Topics given to assertions while testing are dropped
-- (the product owner's choice); the column stays, unused, so older copies of
-- the app don't fail. Safe to run more than once.

alter table public.facts add column if not exists topics text[] not null default '{}';
create index if not exists facts_topics_idx on public.facts using gin (topics);

update public.outline_items set topics = '{}' where topics <> '{}';

-- ===== Part 2: migrations/0019_live_room.sql =====
-- Engage, fixed (November 30, 2026). The page on screen, a revealed
-- knowledge-check answer and the materials shared with the room are kept with
-- the session on the server, as polls already are. Before, the presenter's
-- browser added them only to the room broadcast, so a phone's periodic reload
-- cleared a reveal, and phones that joined late got neither the reveal nor the
-- materials. And a pages deck can be read by anyone with a role on its
-- presentation, so a collaborator can present it. Safe to run more than once.

alter table public.live_sessions add column if not exists page jsonb;
alter table public.live_sessions add column if not exists reveal jsonb;
alter table public.live_sessions add column if not exists materials jsonb not null default '[]'::jsonb;

-- Set any of the room's parts; null for a "set" flag leaves that part as it is.
create or replace function public.live_set_room(p_session uuid, p_set_page boolean, p_page jsonb, p_set_reveal boolean, p_reveal jsonb, p_set_materials boolean, p_materials jsonb)
returns void language sql set search_path = '' as $$
  update public.live_sessions set
    page = case when p_set_page then p_page else page end,
    reveal = case when p_set_reveal then p_reveal else reveal end,
    materials = case when p_set_materials then coalesce(p_materials, '[]'::jsonb) else materials end
  where id = p_session;
$$;

create or replace function public.live_snapshot(p_session uuid)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'session', jsonb_build_object(
      'id', s.id, 'code', s.code, 'locked', s.locked, 'ended', s.ended, 'qa_open', s.qa_open,
      'active_poll', s.active_poll, 'created_at', s.created_at,
      'page', s.page, 'reveal', s.reveal, 'materials', s.materials),
    'polls', coalesce((select jsonb_agg(jsonb_build_object('block_id', p.block_id, 'spec', p.spec, 'open', p.open))
      from public.live_polls p where p.session_id = s.id), '[]'::jsonb),
    'responses', coalesce((select jsonb_agg(jsonb_build_object('block_id', r.block_id, 'device', r.device, 'answer', r.answer,
      'status', r.status, 'flagged', r.flagged, 'at', (extract(epoch from r.at) * 1000)::bigint))
      from public.live_responses r where r.session_id = s.id), '[]'::jsonb),
    'questions', coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'device', q.device, 'text', q.text, 'status', q.status,
      'flagged', q.flagged, 'at', (extract(epoch from q.at) * 1000)::bigint,
      'votes', coalesce((select jsonb_agg(v.device) from public.live_votes v where v.question_id = q.id), '[]'::jsonb))
      order by q.at) from public.live_questions q where q.session_id = s.id), '[]'::jsonb),
    'devices', coalesce((select jsonb_agg(d.device) from public.live_devices d where d.session_id = s.id), '[]'::jsonb)
  )
  from public.live_sessions s where s.id = p_session;
$$;

-- Only the server (service role) may call the live functions.
revoke all on function public.live_set_room(uuid, boolean, jsonb, boolean, jsonb, boolean, jsonb) from public, anon, authenticated;
grant execute on function public.live_set_room(uuid, boolean, jsonb, boolean, jsonb, boolean, jsonb) to service_role;
revoke all on function public.live_snapshot(uuid) from public, anon, authenticated;
grant execute on function public.live_snapshot(uuid) to service_role;

-- A presentation's pages deck is readable by anyone with a role on the presentation (owner, collaborator, viewer).
drop policy if exists "presentation roles read its decks" on public.decks;
create policy "presentation roles read its decks" on public.decks for select
  using (presentation_id is not null and public.presentation_role(presentation_id) is not null);
drop policy if exists "presentation roles read its deck ops" on public.deck_ops;
create policy "presentation roles read its deck ops" on public.deck_ops for select
  using (exists (select 1 from public.decks d where d.id = deck_id and d.presentation_id is not null and public.presentation_role(d.presentation_id) is not null));

-- ===== Part 2: migrations/0020_room_copy.sql =====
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

-- ===== Part 2: migrations/0021_question_pages.sql =====
-- Questions about any page (product owner, November 30, 2026): a question
-- from the room can be about a page the person can see (any page shown so
-- far); it carries that page (its id, number and headline) so the presenter
-- can show it. Safe to run more than once.

alter table public.live_questions add column if not exists page jsonb;

create or replace function public.live_set_question_page(p_session uuid, p_question text, p_page jsonb)
returns void language sql set search_path = '' as $$
  update public.live_questions set page = p_page where session_id = p_session and id = p_question;
$$;
revoke all on function public.live_set_question_page(uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.live_set_question_page(uuid, text, jsonb) to service_role;

create or replace function public.live_snapshot(p_session uuid)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'session', jsonb_build_object(
      'id', s.id, 'code', s.code, 'locked', s.locked, 'ended', s.ended, 'qa_open', s.qa_open,
      'active_poll', s.active_poll, 'created_at', s.created_at,
      'page', s.page, 'reveal', s.reveal, 'materials', s.materials),
    'polls', coalesce((select jsonb_agg(jsonb_build_object('block_id', p.block_id, 'spec', p.spec, 'open', p.open))
      from public.live_polls p where p.session_id = s.id), '[]'::jsonb),
    'responses', coalesce((select jsonb_agg(jsonb_build_object('block_id', r.block_id, 'device', r.device, 'answer', r.answer,
      'status', r.status, 'flagged', r.flagged, 'at', (extract(epoch from r.at) * 1000)::bigint))
      from public.live_responses r where r.session_id = s.id), '[]'::jsonb),
    'questions', coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'device', q.device, 'text', q.text, 'status', q.status,
      'flagged', q.flagged, 'at', (extract(epoch from q.at) * 1000)::bigint, 'page', q.page,
      'votes', coalesce((select jsonb_agg(v.device) from public.live_votes v where v.question_id = q.id), '[]'::jsonb))
      order by q.at) from public.live_questions q where q.session_id = s.id), '[]'::jsonb),
    'devices', coalesce((select jsonb_agg(d.device) from public.live_devices d where d.session_id = s.id), '[]'::jsonb)
  )
  from public.live_sessions s where s.id = p_session;
$$;
revoke all on function public.live_snapshot(uuid) from public, anon, authenticated;
grant execute on function public.live_snapshot(uuid) to service_role;

-- ===== Part 2: migrations/0022_room_save.sql =====
-- Saving the presentation with notes (product owner, November 30, 2026): a
-- per-presentation switch, off by default, lets the room save the whole
-- presentation with their own notes, for a week after the session. Safe to
-- run more than once.

alter table public.presentations add column if not exists room_can_save boolean not null default false;

-- ===== Part 2: migrations/0023_chats.sql =====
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

-- ===== Part 2: migrations/0024_access_requests.sql =====
-- Requests to join (product owner, November 30, 2026): someone who hasn't been
-- invited can ask for an invitation on the sign-in page. The request is kept
-- here for administrators, who see it on People and invite or decline it.
-- Only the server (service role) reads or writes this table: visitors can't
-- see anyone's request, not even their own. Safe to run more than once.

create table if not exists public.access_requests (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  first_name text not null default '',
  last_name text not null default '',
  note text not null default '',
  status text not null default 'waiting' check (status in ('waiting', 'invited', 'declined')),
  created_at timestamptz not null default now(),
  handled_at timestamptz,
  handled_by uuid references auth.users(id) on delete set null
);
-- One open request per address: asking again updates it.
create unique index if not exists access_requests_waiting_email on public.access_requests (lower(email)) where status = 'waiting';
create index if not exists access_requests_status_idx on public.access_requests (status, created_at desc);

alter table public.access_requests enable row level security;
-- No policies: nobody reads or writes it through the public API; the server uses the service role.
revoke all on public.access_requests from anon, authenticated;
grant all on public.access_requests to service_role;

-- ===== Part 2: migrations/0025_about_visits.sql =====
-- Visits to the About page (product owner, November 30, 2026: "how many people
-- click the about page", with names where they can be known). Each visit is
-- counted; a signed-in visitor is recorded by account, and a visit through a
-- personal link (made on People for a named person) by that link. Anyone else
-- is a random browser id only, for counting different visitors: no IP
-- address, no name. Administrators' own visits aren't recorded. Only the
-- server reads or writes these tables. Safe to run more than once.

create table if not exists public.about_links (
  id uuid primary key default gen_random_uuid(),
  token text not null unique,
  name text not null,
  email text not null default '',
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.page_visits (
  id bigserial primary key,
  page text not null default 'about',
  at timestamptz not null default now(),
  visitor text not null default '',
  user_id uuid references auth.users(id) on delete set null,
  link_id uuid references public.about_links(id) on delete set null
);
create index if not exists page_visits_page_at on public.page_visits (page, at desc);
create index if not exists page_visits_visitor on public.page_visits (visitor, at desc);

-- Where a request for a login link came from ('about' when sent from the About page).
alter table public.access_requests add column if not exists source text not null default '';

alter table public.about_links enable row level security;
alter table public.page_visits enable row level security;
revoke all on public.about_links, public.page_visits from anon, authenticated;
grant all on public.about_links, public.page_visits to service_role;
grant usage, select on sequence public.page_visits_id_seq to service_role;

-- ===== Part 2: migrations/0026_soft_delete.sql =====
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

-- ===== Part 2: migrations/0027_outline_removed.sql =====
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

-- ===== Part 2: migrations/0028_poll_results_shown.sql =====
-- Results on phones (product owner, December 2026, after the first live talk).
-- A poll's results stay off the screen until the presenter shows them; the
-- poll whose results are showing is kept with the session, so phones show the
-- same results, live, and a phone that reloads or joins late sees them too.
-- Safe to run more than once.

alter table public.live_sessions add column if not exists results_shown text;

create or replace function public.live_set_results(p_session uuid, p_block text)
returns void language sql set search_path = '' as $$
  update public.live_sessions set results_shown = p_block where id = p_session;
$$;
revoke all on function public.live_set_results(uuid, text) from public, anon, authenticated;
grant execute on function public.live_set_results(uuid, text) to service_role;

create or replace function public.live_snapshot(p_session uuid)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'session', jsonb_build_object(
      'id', s.id, 'code', s.code, 'locked', s.locked, 'ended', s.ended, 'qa_open', s.qa_open,
      'active_poll', s.active_poll, 'created_at', s.created_at,
      'page', s.page, 'reveal', s.reveal, 'materials', s.materials, 'results_shown', s.results_shown),
    'polls', coalesce((select jsonb_agg(jsonb_build_object('block_id', p.block_id, 'spec', p.spec, 'open', p.open))
      from public.live_polls p where p.session_id = s.id), '[]'::jsonb),
    'responses', coalesce((select jsonb_agg(jsonb_build_object('block_id', r.block_id, 'device', r.device, 'answer', r.answer,
      'status', r.status, 'flagged', r.flagged, 'at', (extract(epoch from r.at) * 1000)::bigint))
      from public.live_responses r where r.session_id = s.id), '[]'::jsonb),
    'questions', coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'device', q.device, 'text', q.text, 'status', q.status,
      'flagged', q.flagged, 'at', (extract(epoch from q.at) * 1000)::bigint, 'page', q.page,
      'votes', coalesce((select jsonb_agg(v.device) from public.live_votes v where v.question_id = q.id), '[]'::jsonb))
      order by q.at) from public.live_questions q where q.session_id = s.id), '[]'::jsonb),
    'devices', coalesce((select jsonb_agg(d.device) from public.live_devices d where d.session_id = s.id), '[]'::jsonb)
  )
  from public.live_sessions s where s.id = p_session;
$$;
revoke all on function public.live_snapshot(uuid) from public, anon, authenticated;
grant execute on function public.live_snapshot(uuid) to service_role;
