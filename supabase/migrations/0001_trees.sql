-- Untangly: shared-link tree storage.
-- One row per tree, keyed by the unguessable id from the /t/[id] URL.

create table if not exists public.trees (
  id text primary key,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.trees enable row level security;

-- Access model: no accounts, no auth. The id itself — a UUID minted
-- client-side, ~122 bits of entropy — IS the credential: whoever has the
-- /t/[id] link can read and write that tree.
--
-- A note on what RLS can and can't enforce here, so the security model is
-- explicit rather than assumed: Postgres RLS predicates are evaluated per
-- ROW, against that row's own columns (or session/auth state) — they
-- cannot require "the caller's query included a WHERE id = ... filter",
-- because RLS has no visibility into the shape of the request itself,
-- only the rows it would return. Without any auth (no JWT, no session),
-- there is no request-scoped value for a policy to check an id against.
-- So the policies below are permissive on rows themselves; the actual
-- barrier is entirely "you must already know the id to construct a
-- request for it" — this is the id-as-capability model the task calls
-- for, and it's also what Realtime needs: postgres_changes subscriptions
-- are authorized against the same SELECT policy, so a subscriber must be
-- allowed to read the table at all in order to receive row-change events
-- for the one id they filtered their subscription to.
--
-- The residual gap worth knowing about: the anon key is public by design
-- (it ships in client JS), and a party who has it could in principle call
-- the REST or Realtime API with NO id filter and receive every row, since
-- nothing here can force a filter to be present. The app itself never
-- does this (every query and subscription is scoped to one id), and
-- brute-forcing a valid UUID is computationally infeasible, but this is
-- not a cryptographically enforced boundary the way per-user auth would
-- be. If that gap ever matters, the fix is Supabase Anonymous Auth (a
-- per-browser identity with no sign-in UI) plus a real per-row owner
-- check — deliberately not built here, per keeping a two-person tree
-- simple.
create policy "read a tree by id" on public.trees
  for select
  to anon
  using (true);

create policy "create a tree" on public.trees
  for insert
  to anon
  with check (true);

create policy "update a tree by id" on public.trees
  for update
  to anon
  using (true)
  with check (true);

create policy "delete a tree by id" on public.trees
  for delete
  to anon
  using (true);

-- Realtime: broadcast changes on this table so a subscriber filtered to
-- one id gets the other device's edits live. Guarded so this migration
-- can be re-run safely.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'trees'
  ) then
    alter publication supabase_realtime add table public.trees;
  end if;
end $$;
