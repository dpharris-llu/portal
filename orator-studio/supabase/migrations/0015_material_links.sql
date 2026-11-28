-- Lasting links to shared files (product owner, November 28, 2026): a shared
-- material gets its own OratorStudio link (/m/<token>) that works for as long
-- as it's shared. Opening it, the server checks the material is still shared
-- and hands over the file through a fresh short-lived private link, so the
-- file never becomes public. Unsharing clears the token: every copy of the
-- link stops working; sharing again issues a new one. Only the server reads
-- tokens to resolve links (with the service key); owners see their own.

alter table public.presentation_materials add column if not exists share_token text;
create unique index if not exists presentation_materials_share_token_idx on public.presentation_materials (share_token) where share_token is not null;
