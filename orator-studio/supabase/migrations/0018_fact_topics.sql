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
