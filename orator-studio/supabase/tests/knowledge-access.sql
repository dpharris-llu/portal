-- Access rules of the knowledge model (0006), exercised as three people: an
-- author, a colleague (collaborator, then viewer) and a stranger. Run with
-- scripts/test-db.sh, which applies every migration to a throwaway Postgres.
\set ON_ERROR_STOP 0
\pset tuples_only on
create or replace function pg_temp.as_user(u text) returns void language plpgsql as $$ begin perform set_config('request.jwt.claim.sub', u, false); end $$;
-- AUTHOR builds knowledge
set role authenticated;
select pg_temp.as_user('11111111-1111-1111-1111-111111111111');
insert into sources (id, kind, title) values ('aaaaaaaa-0000-0000-0000-000000000001', 'paper', 'A made-up walking study') returning 'source saved and returned: ' || title;
insert into facts (id, source_id, text, quote, page, checked) values ('bbbbbbbb-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001', 'Walking lowered HbA1c', 'HbA1c fell', 3, true) returning 'fact saved and returned';
insert into facts (id, source_id, text) values ('bbbbbbbb-0000-0000-0000-000000000002', 'aaaaaaaa-0000-0000-0000-000000000001', 'Older adults saw less effect');
insert into topics (id, name, keywords) values ('cccccccc-0000-0000-0000-000000000001', 'Walking and diabetes', '{walking,diabetes}') returning 'topic saved and returned: ' || name;
insert into assertions (id, topic_id, text) values ('dddddddd-0000-0000-0000-000000000001', 'cccccccc-0000-0000-0000-000000000001', 'Coached walking is worth funding') returning 'assertion saved and returned';
insert into assertion_facts (assertion_id, fact_id, role) values ('dddddddd-0000-0000-0000-000000000001', 'bbbbbbbb-0000-0000-0000-000000000001', 'supports'), ('dddddddd-0000-0000-0000-000000000001', 'bbbbbbbb-0000-0000-0000-000000000002', 'qualifies');
select 'auto-linked source to topic: ' || count(*) from topic_sources;
insert into presentations (id, title, purpose, audience) values ('eeeeeeee-0000-0000-0000-000000000001', 'Board talk', 'Decide on funding', 'Board') returning 'presentation saved and returned: ' || title;
insert into presentation_topics values ('eeeeeeee-0000-0000-0000-000000000001', 'cccccccc-0000-0000-0000-000000000001', 1);
insert into presentation_assertions values ('eeeeeeee-0000-0000-0000-000000000001', 'dddddddd-0000-0000-0000-000000000001', 'cccccccc-0000-0000-0000-000000000001', 1);
-- STRANGER sees nothing private
select pg_temp.as_user('33333333-3333-3333-3333-333333333333');
select 'stranger sees topics: ' || count(*) from topics;
select 'stranger sees sources: ' || count(*) from sources;
select 'stranger sees facts: ' || count(*) from facts;
select 'stranger sees presentations: ' || count(*) from presentations;
-- AUTHOR makes COLLEAGUE a collaborator on the topic
select pg_temp.as_user('11111111-1111-1111-1111-111111111111');
insert into members (object_type, object_id, user_id, role) values ('topic', 'cccccccc-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222', 'collaborator');
-- COLLEAGUE
select pg_temp.as_user('22222222-2222-2222-2222-222222222222');
select 'colleague sees topics: ' || count(*) from topics;
select 'colleague sees linked sources: ' || count(*) from sources;
select 'colleague sees facts: ' || count(*) from facts;
select 'colleague sees the board talk (not shared): ' || count(*) from presentations;
update assertions set text = 'Hijacked' where id = 'dddddddd-0000-0000-0000-000000000001';
select 'author assertion after colleague edit attempt: ' || text from assertions where id = 'dddddddd-0000-0000-0000-000000000001';
insert into assertions (id, topic_id, text, builds_on) values ('dddddddd-0000-0000-0000-000000000002', 'cccccccc-0000-0000-0000-000000000001', 'Coached walking is worth funding for adults under 65', 'dddddddd-0000-0000-0000-000000000001');
select 'colleague enhanced assertion added: ' || count(*) from assertions where author_id = '22222222-2222-2222-2222-222222222222';
insert into comments (object_type, object_id, text) values ('assertion', 'dddddddd-0000-0000-0000-000000000001', 'Consider the age limit');
select 'colleague comment added: ' || count(*) from comments;
update facts set text = 'tampered' where id = 'bbbbbbbb-0000-0000-0000-000000000001';
select 'fact after colleague edit attempt: ' || text from facts where id = 'bbbbbbbb-0000-0000-0000-000000000001';
-- VIEWER cannot add
select pg_temp.as_user('11111111-1111-1111-1111-111111111111');
update members set role = 'viewer' where user_id = '22222222-2222-2222-2222-222222222222';
select pg_temp.as_user('22222222-2222-2222-2222-222222222222');
insert into assertions (topic_id, text) values ('cccccccc-0000-0000-0000-000000000001', 'viewer should not add this');
select 'viewer assertions after attempt: ' || count(*) from assertions where text like 'viewer%';
-- AUTHOR discards a fact: review flags on the assertion and the presentation
select pg_temp.as_user('11111111-1111-1111-1111-111111111111');
update facts set status = 'discarded', discard_reason = 'superseded' where id = 'bbbbbbbb-0000-0000-0000-000000000001';
select 'flags: ' || string_agg(object_type, ', ' order by object_type) from review_flags where resolved_at is null;
-- Public source readable by the stranger
update sources set is_public = true where id = 'aaaaaaaa-0000-0000-0000-000000000001';
select pg_temp.as_user('33333333-3333-3333-3333-333333333333');
select 'stranger sees public source: ' || count(*) from sources;
select 'stranger sees its facts: ' || count(*) from facts;
select 'stranger still sees topic: ' || count(*) from topics;
-- INGESTION (0009): an author's jobs, items and sources to explore are theirs alone
select pg_temp.as_user('11111111-1111-1111-1111-111111111111');
insert into ingest_jobs (id, title) values ('ffffffff-0000-0000-0000-000000000001', 'My work') returning 'ingest job saved and returned: ' || title;
insert into ingest_items (job_id, kind, origin, title) values ('ffffffff-0000-0000-0000-000000000001', 'own', 'upload', 'A made-up sermon') returning 'ingest item saved and returned: ' || title;
insert into to_explore (title) values ('A cited work') returning 'source to explore saved and returned';
select pg_temp.as_user('22222222-2222-2222-2222-222222222222');
select 'colleague sees ingest jobs: ' || count(*) from ingest_jobs;
select 'colleague sees ingest items: ' || count(*) from ingest_items;
select 'colleague sees sources to explore: ' || count(*) from to_explore;
-- OUTLINE (0011): the owner shapes it; a stranger sees nothing
select pg_temp.as_user('11111111-1111-1111-1111-111111111111');
insert into outline_sections (id, presentation_id, title) values ('abababab-0000-0000-0000-000000000001', 'eeeeeeee-0000-0000-0000-000000000001', 'Why rest matters') returning 'outline section saved and returned: ' || title;
insert into outline_items (presentation_id, section_id, page_type, intent) values ('eeeeeeee-0000-0000-0000-000000000001', 'abababab-0000-0000-0000-000000000001', 'assertion', 'An assertion about rest and burnout') returning 'outline item saved and returned: ' || intent;
select pg_temp.as_user('33333333-3333-3333-3333-333333333333');
select 'stranger sees outline items: ' || count(*) from outline_items;
insert into outline_items (presentation_id, section_id, intent) values ('eeeeeeee-0000-0000-0000-000000000001', 'abababab-0000-0000-0000-000000000001', 'stranger item');
select 'outline items after stranger attempt: ' || count(*) from outline_items where intent = 'stranger item';
-- OUTLINE EVIDENCE (0012): the owner links a fact to an item; a stranger can't see or add links
select pg_temp.as_user('11111111-1111-1111-1111-111111111111');
insert into outline_item_facts (item_id, fact_id, presentation_id, role) select id, 'bbbbbbbb-0000-0000-0000-000000000002', presentation_id, 'qualifies' from outline_items limit 1 returning 'outline evidence linked and returned: ' || role;
select pg_temp.as_user('33333333-3333-3333-3333-333333333333');
select 'stranger sees outline evidence: ' || count(*) from outline_item_facts;
-- LIBRARY (0013): personal items and files are private; LLU's are readable by all, added by administrators only
select pg_temp.as_user('11111111-1111-1111-1111-111111111111');
insert into library_items (kind, title, storage_path) values ('image', 'My photo', '11111111-1111-1111-1111-111111111111/a.jpg') returning 'library item saved and returned: ' || title;
insert into storage.objects (bucket_id, name) values ('library', '11111111-1111-1111-1111-111111111111/a.jpg') returning 'own file stored: ' || name;
insert into storage.objects (bucket_id, name) values ('library', '22222222-2222-2222-2222-222222222222/x.jpg');
select 'files in another person''s folder after attempt: ' || count(*) from storage.objects where name like '2222%';
insert into library_items (scope, kind, title, storage_path) values ('llu', 'image', 'LLU logo', 'llu/logo.png');
select 'LLU items added by a non-administrator: ' || count(*) from library_items where scope = 'llu';
select pg_temp.as_user('33333333-3333-3333-3333-333333333333');
select 'stranger sees library items: ' || count(*) from library_items;
select 'stranger sees files: ' || count(*) from storage.objects;
-- MATERIALS (0014): the owner attaches their own item; a stranger can't see or attach
select pg_temp.as_user('11111111-1111-1111-1111-111111111111');
insert into presentation_materials (presentation_id, item_id) select 'eeeeeeee-0000-0000-0000-000000000001', id from library_items where title = 'My photo' returning 'material attached and returned';
select pg_temp.as_user('33333333-3333-3333-3333-333333333333');
select 'stranger sees materials: ' || count(*) from presentation_materials;
-- LIVE DATA (0016): administrators approve hosts and set up connections; everyone signed in reads them; others can't change them
reset role;
insert into public.app_admins (user_id) values ('22222222-2222-2222-2222-222222222222');
set role authenticated;
select pg_temp.as_user('22222222-2222-2222-2222-222222222222');
insert into data_hosts (host) values ('api.weather.gov') returning 'host approved by an administrator: ' || host;
insert into data_connections (name, url, mapping) values ('Loma Linda forecast', 'https://api.weather.gov/points/34.0483,-117.2611', '{"list": "properties.periods"}') returning 'connection saved by an administrator: ' || name;
select pg_temp.as_user('11111111-1111-1111-1111-111111111111');
select 'others see connections: ' || count(*) from data_connections;
insert into data_hosts (host) values ('evil.example.com');
insert into data_connections (name, url) values ('mine', 'https://evil.example.com/feed');
update data_connections set url = 'https://evil.example.com/feed';
select 'hosts after a non-administrator''s attempt: ' || count(*) from data_hosts;
select 'connections pointing elsewhere after a non-administrator''s attempt: ' || count(*) from data_connections where url like '%evil%';
-- ENGAGE (0019): a presentation's pages deck is readable by its collaborators, not strangers
set role authenticated;
select pg_temp.as_user('11111111-1111-1111-1111-111111111111');
insert into presentations (id, title) values ('eeeeeeee-0000-0000-0000-000000000019', 'Engage talk');
insert into decks (id, tenant_id, presentation_id, title, snapshot) select 'pages-eeeeeeee-0000-0000-0000-000000000019', tenant_id, 'eeeeeeee-0000-0000-0000-000000000019', 'Engage talk', '{}'::jsonb from memberships where user_id = '11111111-1111-1111-1111-111111111111' limit 1;
select 'author sees the pages deck: ' || count(*) from decks where id = 'pages-eeeeeeee-0000-0000-0000-000000000019';
select pg_temp.as_user('33333333-3333-3333-3333-333333333333');
select 'stranger sees the pages deck: ' || count(*) from decks where id = 'pages-eeeeeeee-0000-0000-0000-000000000019';
select pg_temp.as_user('11111111-1111-1111-1111-111111111111');
insert into members (object_type, object_id, user_id, role) values ('presentation', 'eeeeeeee-0000-0000-0000-000000000019', '22222222-2222-2222-2222-222222222222', 'collaborator');
select pg_temp.as_user('22222222-2222-2222-2222-222222222222');
select 'collaborator sees the pages deck: ' || count(*) from decks where id = 'pages-eeeeeeee-0000-0000-0000-000000000019';
-- ENGAGE (0019): the room's page, reveal and materials are kept with the session
reset role;
create temp table eng019 as select public.live_create('ENG019', '11111111-1111-1111-1111-111111111111', 'x') as id;
select public.live_set_room(id, true, '{"headline":"Rest lowers burnout","number":3,"total":12}', true, '{"blockId":"k1","question":"Q","options":["A","B"],"correct":1,"explanation":"E"}', true, '[{"title":"Handout","kind":"file","url":"https://example.org/m/a"}]') from eng019;
select public.live_set_room(id, false, null, false, null, false, null) from eng019;
select 'live room kept: ' || (s->'session'->'page'->>'headline') || ' / correct ' || (s->'session'->'reveal'->>'correct') || ' / materials ' || jsonb_array_length(s->'session'->'materials') from (select public.live_snapshot(id) as s from eng019) x;
select public.live_set_room(id, false, null, true, null, true, '[]') from eng019;
select 'after withdrawal: reveal ' || coalesce(s->'session'->>'reveal', 'none') || ' / materials ' || jsonb_array_length(s->'session'->'materials') || ' / page still ' || (s->'session'->'page'->>'number') from (select public.live_snapshot(id) as s from eng019) x;
-- QUESTIONS ABOUT A PAGE (0021)
select public.live_join('ENG019', 'phone-000000001', 100) from eng019;
select public.live_ask(id, 'phone-000000001', 'q19', 'Why rest?', false, 0) from eng019;
select public.live_set_question_page(id, 'q19', '{"id":"s4","number":4,"headline":"Rest lowers burnout"}') from eng019;
select 'question about page: ' || (q->'page'->>'number') || ' / ' || (q->>'text') from (select jsonb_array_elements(public.live_snapshot(id)->'questions') as q from eng019) x;
-- 0028: the poll whose results are on screen is kept with the session, for phones.
select public.live_set_results(id, 'p1') from eng019;
select 'results shown: ' || (public.live_snapshot(id)->'session'->>'results_shown') from eng019;
select public.live_set_results(id, null) from eng019;
select 'results hidden: ' || coalesce(public.live_snapshot(id)->'session'->>'results_shown', 'none') from eng019;

-- REQUESTS TO JOIN (0024): only the server reads or writes them
reset role;
insert into public.access_requests (email, first_name, last_name, note) values ('visitor@example.org', 'Vee', 'Sitor', 'lectures');
select 'one open request per address: checked';
do $$ begin
  begin
    insert into public.access_requests (email, first_name, last_name) values ('VISITOR@example.org', 'V', 'S');
    raise exception 'a second open request was allowed';
  exception when unique_violation then null;
  end;
end $$;
set role authenticated;
do $$ begin
  begin
    perform 1 from public.access_requests;
    raise exception 'a signed-in person could read requests';
  exception when insufficient_privilege then null;
  end;
end $$;
set role anon;
do $$ begin
  begin
    insert into public.access_requests (email) values ('x@example.org');
    raise exception 'a visitor could write a request directly';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
select 'requests: server only';

-- ABOUT VISITS (0025): only the server reads or writes them
insert into public.about_links (token, name) values ('Tok3nAbc12', 'Pat Example');
insert into public.page_visits (visitor, link_id) select 'browser-1', id from public.about_links where token = 'Tok3nAbc12';
insert into public.page_visits (visitor) values ('browser-2');
select 'about visits: ' || count(*) || ', named ' || count(link_id) from public.page_visits;
set role anon;
do $$ begin
  begin
    perform 1 from public.page_visits;
    raise exception 'a visitor could read visits';
  exception when insufficient_privilege then null;
  end;
end $$;
set role authenticated;
do $$ begin
  begin
    perform 1 from public.about_links;
    raise exception 'a signed-in person could read personal links';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;
select 'visits: server only';

-- ARCHIVE AND TRASH (0026): moving to Trash keeps the row and records who
select pg_temp.as_user('11111111-1111-1111-1111-111111111111');
set role authenticated;
insert into public.presentations (id, owner_id, title) values ('99999999-0026-0026-0026-000000000001', '11111111-1111-1111-1111-111111111111', 'Old duplicate');
update public.presentations set deleted_at = now() where id = '99999999-0026-0026-0026-000000000001';
select 'trash keeps it: ' || title || ', deleted by owner: ' || (deleted_by = '11111111-1111-1111-1111-111111111111') from public.presentations where id = '99999999-0026-0026-0026-000000000001';
update public.presentations set deleted_at = null where id = '99999999-0026-0026-0026-000000000001';
select 'restored: ' || (deleted_at is null and deleted_by is null) from public.presentations where id = '99999999-0026-0026-0026-000000000001';
reset role;

-- THE PLAN'S REMOVED ITEMS (0027): marked removed, links kept
select pg_temp.as_user('11111111-1111-1111-1111-111111111111');
set role authenticated;
insert into public.presentations (id, owner_id, title) values ('99999999-0027-0027-0027-000000000001', '11111111-1111-1111-1111-111111111111', 'Plan with a removal');
insert into public.outline_sections (id, presentation_id, title, position) values ('99999999-0027-0027-0027-000000000002', '99999999-0027-0027-0027-000000000001', 'Why rest', 0);
insert into public.outline_items (id, presentation_id, section_id, position, label) values ('99999999-0027-0027-0027-000000000003', '99999999-0027-0027-0027-000000000001', '99999999-0027-0027-0027-000000000002', 0, 'Rest lowers burnout');
update public.outline_items set removed_at = now(), removed_batch = 'removed:test' where id = '99999999-0027-0027-0027-000000000003';
select 'removed item kept: ' || label || ' / ' || removed_batch from public.outline_items where id = '99999999-0027-0027-0027-000000000003';
update public.outline_items set removed_at = null, removed_batch = null where id = '99999999-0027-0027-0027-000000000003';
select 'restored: ' || (removed_at is null) from public.outline_items where id = '99999999-0027-0027-0027-000000000003';
reset role;
