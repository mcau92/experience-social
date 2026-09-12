-- experience_photos has RLS enabled since 0001 but only ever got select
-- policies, so every insert was denied by default. Run after 0007.

drop policy if exists experience_photos_insert_own on experience_photos;
create policy experience_photos_insert_own
on experience_photos for insert to authenticated
with check (user_id = auth.uid() and is_experience_owner(experience_id));

drop policy if exists experience_photos_update_own on experience_photos;
create policy experience_photos_update_own
on experience_photos for update to authenticated
using (user_id = auth.uid() and is_experience_owner(experience_id))
with check (user_id = auth.uid() and is_experience_owner(experience_id));

drop policy if exists experience_photos_delete_own on experience_photos;
create policy experience_photos_delete_own
on experience_photos for delete to authenticated
using (user_id = auth.uid() and is_experience_owner(experience_id));
