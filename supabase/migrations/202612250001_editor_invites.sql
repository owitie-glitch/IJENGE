-- Only server-side staff actions can issue, list or consume an invitation.
create table if not exists public.ijenge_editor_invites (
  email text primary key,
  id uuid not null unique,
  digest text not null,
  expires_at timestamptz not null
);
alter table public.ijenge_editor_invites enable row level security;
revoke all on public.ijenge_editor_invites from public, anon, authenticated;
grant select, insert, update, delete on public.ijenge_editor_invites to service_role;
