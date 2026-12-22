-- Only the server uses these tables. Staff sign in through Supabase Auth.
create table if not exists public.ijenge_site (
  id integer primary key check (id = 1),
  revision integer not null default 0,
  live jsonb,
  draft jsonb
);
insert into public.ijenge_site (id) values (1) on conflict do nothing;
create table if not exists public.ijenge_enquiries (
  id uuid primary key,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('quote','call')),
  fields jsonb not null,
  status text not null check (status in ('New','In progress','Closed'))
);
create table if not exists public.ijenge_counts (
  day date not null default (now() at time zone 'Africa/Nairobi')::date,
  item text not null,
  views integer not null default 1,
  primary key (day,item)
);
alter table public.ijenge_site enable row level security;
alter table public.ijenge_enquiries enable row level security;
alter table public.ijenge_counts enable row level security;
revoke all on public.ijenge_site, public.ijenge_enquiries, public.ijenge_counts from anon, authenticated;
grant select, update on public.ijenge_site to service_role;
grant select, insert, update, delete on public.ijenge_enquiries to service_role;
grant select, insert, update, delete on public.ijenge_counts to service_role;
create or replace function public.ijenge_count(metric text)
returns integer language plpgsql set search_path = '' as $$
declare n integer;
begin
  insert into public.ijenge_counts(item) values(metric)
  on conflict (day,item) do update set views = public.ijenge_counts.views + 1
  returning views into n;
  if metric like 'limit:%' and n = 1 then
    delete from public.ijenge_counts where day < current_date - 1 and item like 'limit:%';
  end if;
  return n;
end $$;
revoke execute on function public.ijenge_count(text) from public, anon, authenticated;
grant execute on function public.ijenge_count(text) to service_role;
insert into storage.buckets (id, name, public, allowed_mime_types)
values ('ijenge-images','ijenge-images',false,array['image/webp']) on conflict do nothing;
