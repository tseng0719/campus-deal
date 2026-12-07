alter table public.campus_resource_reports
  drop constraint if exists campus_resource_reports_status_check;

alter table public.campus_resource_reports
  add constraint campus_resource_reports_status_check
  check (status in ('open', 'pending', 'in_review', 'confirmed', 'resolved', 'dismissed'));

create or replace function public.guard_report_update()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if auth.uid() is null or public.is_admin() then
    return new;
  end if;
  raise exception 'only admins can update reports';
end;
$$;

drop trigger if exists campus_resource_reports_guard on public.campus_resource_reports;
create trigger campus_resource_reports_guard
  before update on public.campus_resource_reports
  for each row execute function public.guard_report_update();

drop trigger if exists reports_guard on public.reports;
create trigger reports_guard
  before update on public.reports
  for each row execute function public.guard_report_update();

revoke all on function public.guard_report_update() from public;
