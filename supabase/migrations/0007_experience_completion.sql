-- Adds experience completion (rating + finalization) and a storage bucket
-- for experience photo uploads. Run after 0006.

alter table experiences add column if not exists overall_rating int;
alter table experiences drop constraint if exists chk_overall_rating_range;
alter table experiences add constraint chk_overall_rating_range
  check (overall_rating is null or (overall_rating between 1 and 5));

insert into storage.buckets (id, name, public)
values ('experience-photos', 'experience-photos', true)
on conflict (id) do nothing;

drop policy if exists experience_photos_storage_public_read on storage.objects;
create policy experience_photos_storage_public_read
on storage.objects for select
using (bucket_id = 'experience-photos');

drop policy if exists experience_photos_storage_insert_own on storage.objects;
create policy experience_photos_storage_insert_own
on storage.objects for insert to authenticated
with check (
  bucket_id = 'experience-photos'
  and is_experience_owner(((storage.foldername(name))[1])::uuid)
);

drop policy if exists experience_photos_storage_delete_own on storage.objects;
create policy experience_photos_storage_delete_own
on storage.objects for delete to authenticated
using (
  bucket_id = 'experience-photos'
  and is_experience_owner(((storage.foldername(name))[1])::uuid)
);

-- Once an experience is finalized (published to the feed), its base data
-- and day-by-day timeline are frozen; only photos and the rating can change.
create or replace function block_locked_experience_edit()
returns trigger
language plpgsql
as $$
begin
  if old.status = 'publishable' and (
    new.title is distinct from old.title
    or new.category is distinct from old.category
    or new.start_date is distinct from old.start_date
    or new.end_date is distinct from old.end_date
    or new.location_text is distinct from old.location_text
    or new.notes is distinct from old.notes
    or new.visibility is distinct from old.visibility
  ) then
    raise exception 'Experience is finalized: only photos and the rating can be changed';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_block_locked_experience_edit on experiences;
create trigger trg_block_locked_experience_edit
before update on experiences
for each row execute function block_locked_experience_edit();

create or replace function block_locked_experience_points()
returns trigger
language plpgsql
as $$
declare
  v_status experience_status;
begin
  select status into v_status from experiences where id = coalesce(new.experience_id, old.experience_id);
  if v_status = 'publishable' then
    raise exception 'Experience is finalized: day details can no longer be edited';
  end if;
  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_block_locked_experience_points on experience_points;
create trigger trg_block_locked_experience_points
before insert or update or delete on experience_points
for each row execute function block_locked_experience_points();
