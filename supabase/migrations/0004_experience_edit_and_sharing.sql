-- Adds experience sharing with specific users and cleans up out-of-range day
-- details when an experience's dates are edited down. Run after 0003.

create table if not exists experience_shares (
  id uuid primary key default gen_random_uuid(),
  experience_id uuid not null references experiences(id) on delete cascade,
  shared_with_user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (experience_id, shared_with_user_id)
);

alter table experience_shares enable row level security;

-- Security definer helpers bypass RLS for this single cross-table check,
-- so the experiences <-> experience_shares policies below don't recurse
-- into each other (which would raise "infinite recursion detected in policy").
create or replace function is_experience_owner(exp_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from experiences e
    where e.id = exp_id and e.user_id = auth.uid()
  );
$$;

create or replace function is_experience_shared_with_me(exp_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from experience_shares s
    where s.experience_id = exp_id and s.shared_with_user_id = auth.uid()
  );
$$;

drop policy if exists experience_shares_select on experience_shares;
create policy experience_shares_select
on experience_shares for select to authenticated
using (
  shared_with_user_id = auth.uid()
  or is_experience_owner(experience_shares.experience_id)
);

drop policy if exists experience_shares_insert_own on experience_shares;
create policy experience_shares_insert_own
on experience_shares for insert to authenticated
with check (is_experience_owner(experience_shares.experience_id));

drop policy if exists experience_shares_delete_own on experience_shares;
create policy experience_shares_delete_own
on experience_shares for delete to authenticated
using (is_experience_owner(experience_shares.experience_id));

-- Sharing grants visibility regardless of the experience's visibility mode.
drop policy if exists experiences_select_shared on experiences;
create policy experiences_select_shared
on experiences for select to authenticated
using (is_experience_shared_with_me(experiences.id));

drop policy if exists experience_photos_select_shared on experience_photos;
create policy experience_photos_select_shared
on experience_photos for select to authenticated
using (is_experience_shared_with_me(experience_photos.experience_id));

drop policy if exists experience_points_select_shared on experience_points;
create policy experience_points_select_shared
on experience_points for select to authenticated
using (is_experience_shared_with_me(experience_points.experience_id));

-- If start/end dates shrink, drop day details that no longer fit the timeline.
create or replace function cleanup_points_on_date_shrink()
returns trigger
language plpgsql
as $$
declare
  v_max_day int;
begin
  v_max_day := (new.end_date - new.start_date) + 1;
  delete from experience_points
  where experience_id = new.id and day_number > v_max_day;
  return new;
end;
$$;

drop trigger if exists trg_cleanup_points_on_date_shrink on experiences;
create trigger trg_cleanup_points_on_date_shrink
after update of start_date, end_date on experiences
for each row execute function cleanup_points_on_date_shrink();
