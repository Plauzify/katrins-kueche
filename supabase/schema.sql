create table public.family_members (
 slot smallint primary key check(slot between 1 and 4),
 member_id uuid not null unique references auth.users(id) on delete cascade
);
create table public.family_board (
 id smallint primary key default 1 check(id=1),
 revision bigint not null default 1,
 data jsonb not null check (data ?& array['recipes','weeks'] and jsonb_typeof(data->'recipes')='array' and jsonb_typeof(data->'weeks')='object' and jsonb_array_length(data->'recipes')>=1 and octet_length(data::text)<4000000)
);
alter table public.family_members enable row level security;
alter table public.family_board enable row level security;
revoke all on public.family_members,public.family_board from public,anon,authenticated;
grant select on public.family_members to authenticated;
grant select,update(revision,data) on public.family_board to authenticated;
create policy own_slot on public.family_members for select to authenticated using (member_id=(select auth.uid()));
create policy family_read on public.family_board for select to authenticated using (exists(select 1 from public.family_members where member_id=(select auth.uid())));
create policy family_edit on public.family_board for update to authenticated using (exists(select 1 from public.family_members where member_id=(select auth.uid()))) with check (exists(select 1 from public.family_members where member_id=(select auth.uid())));
alter publication supabase_realtime add table public.family_board;
