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
