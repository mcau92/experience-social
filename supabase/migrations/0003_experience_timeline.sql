-- Adds day-by-day timeline support to experience_points (renamed conceptually to "steps").
-- Run this in the Supabase SQL editor after 0002_feed_visibility_policies.sql.

alter table experience_points rename column name to title;
alter table experience_points add column if not exists location text;
alter table experience_points add column if not exists time_label text;
alter table experience_points add column if not exists day_number int not null default 1;
alter table experience_points add column if not exists sort_order int not null default 0;

alter table experience_points drop constraint if exists chk_day_number_positive;
alter table experience_points add constraint chk_day_number_positive check (day_number >= 1);

create or replace function validate_point_day_number()
returns trigger
language plpgsql
as $$
declare
  v_start_date date;
  v_end_date date;
  v_max_day int;
begin
  select start_date, end_date into v_start_date, v_end_date
  from experiences
  where id = new.experience_id and user_id = auth.uid();

  if v_start_date is null then
    raise exception 'Experience not found or not owned by user';
  end if;

  v_max_day := (v_end_date - v_start_date) + 1;
  if new.day_number > v_max_day then
    raise exception 'day_number exceeds experience duration';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_validate_point_day_number on experience_points;
create trigger trg_validate_point_day_number
before insert or update on experience_points
for each row execute function validate_point_day_number();

drop policy if exists experience_points_select_own on experience_points;
create policy experience_points_select_own
on experience_points for select to authenticated
using (
  exists (
    select 1 from experiences e
    where e.id = experience_points.experience_id and e.user_id = auth.uid()
  )
);

drop policy if exists experience_points_insert_own on experience_points;
create policy experience_points_insert_own
on experience_points for insert to authenticated
with check (
  exists (
    select 1 from experiences e
    where e.id = experience_points.experience_id and e.user_id = auth.uid()
  )
);

drop policy if exists experience_points_update_own on experience_points;
create policy experience_points_update_own
on experience_points for update to authenticated
using (
  exists (
    select 1 from experiences e
    where e.id = experience_points.experience_id and e.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from experiences e
    where e.id = experience_points.experience_id and e.user_id = auth.uid()
  )
);

drop policy if exists experience_points_delete_own on experience_points;
create policy experience_points_delete_own
on experience_points for delete to authenticated
using (
  exists (
    select 1 from experiences e
    where e.id = experience_points.experience_id and e.user_id = auth.uid()
  )
);
