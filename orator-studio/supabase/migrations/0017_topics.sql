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
