-- GoVibe RPCs must not be executable by Viable's DB role on a shared host.
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'viable_app') then
    if exists (
      select 1 from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname = 'admin_sales_analytics'
    ) then
      revoke execute on function public.admin_sales_analytics(timestamptz, timestamptz) from viable_app;
    end if;
    if exists (
      select 1 from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname = 'admin_logistics_analytics'
    ) then
      revoke execute on function public.admin_logistics_analytics() from viable_app;
    end if;
    if exists (
      select 1 from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname = 'record_site_visit'
    ) then
      revoke execute on function public.record_site_visit(text) from viable_app;
    end if;
  end if;
end $$;
