begin;
create table public.elsewhere_workspaces (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  revision integer not null default 1 check (revision > 0),
  data jsonb not null check (
    jsonb_typeof(data) = 'object' and data @> '{"version":1}' and
    octet_length(data::text) <= 3100000
  )
);

alter table public.elsewhere_workspaces enable row level security;
revoke all on public.elsewhere_workspaces from public, anon, authenticated, service_role;
grant select, insert (data), update (data, revision) on public.elsewhere_workspaces to authenticated;
create policy own_elsewhere_workspace on public.elsewhere_workspaces
  for all to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create function public.elsewhere_workspace_revision() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.revision <> old.revision + 1 then
    raise exception 'Stale atlas revision';
  end if;
  return new;
end
$$;
revoke all on function public.elsewhere_workspace_revision() from public, anon, authenticated, service_role;
create trigger elsewhere_workspace_revision before update on public.elsewhere_workspaces
  for each row execute function public.elsewhere_workspace_revision();
commit;
