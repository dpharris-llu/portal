-- Saving the presentation with notes (product owner, November 30, 2026): a
-- per-presentation switch, off by default, lets the room save the whole
-- presentation with their own notes, for a week after the session. Safe to
-- run more than once.

alter table public.presentations add column if not exists room_can_save boolean not null default false;
