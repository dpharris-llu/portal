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
