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
