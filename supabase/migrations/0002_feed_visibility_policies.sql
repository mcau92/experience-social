-- Additional RLS policies required for the social feed to work.
-- Run this in the Supabase SQL editor after 0001_init_mvp.sql.

drop policy if exists experiences_select_public on experiences;
create policy experiences_select_public
on experiences for select to authenticated
using (visibility = 'public');

drop policy if exists friendships_select_participant on friendships;
create policy friendships_select_participant
on friendships for select to authenticated
using (requester_id = auth.uid() or addressee_id = auth.uid());

drop policy if exists friendships_insert_requester on friendships;
create policy friendships_insert_requester
on friendships for insert to authenticated
with check (requester_id = auth.uid());

drop policy if exists friendships_update_participant on friendships;
create policy friendships_update_participant
on friendships for update to authenticated
using (requester_id = auth.uid() or addressee_id = auth.uid())
with check (requester_id = auth.uid() or addressee_id = auth.uid());

drop policy if exists experiences_select_friends on experiences;
create policy experiences_select_friends
on experiences for select to authenticated
using (
  visibility = 'friends'
  and exists (
    select 1 from friendships f
    where f.status = 'accepted'
      and (
        (f.requester_id = auth.uid() and f.addressee_id = experiences.user_id)
        or (f.addressee_id = auth.uid() and f.requester_id = experiences.user_id)
      )
  )
);

drop policy if exists experience_photos_select_visible on experience_photos;
create policy experience_photos_select_visible
on experience_photos for select to authenticated
using (
  exists (
    select 1 from experiences e
    where e.id = experience_photos.experience_id
      and (
        e.user_id = auth.uid()
        or e.visibility = 'public'
        or (
          e.visibility = 'friends'
          and exists (
            select 1 from friendships f
            where f.status = 'accepted'
              and (
                (f.requester_id = auth.uid() and f.addressee_id = e.user_id)
                or (f.addressee_id = auth.uid() and f.requester_id = e.user_id)
              )
          )
        )
      )
  )
);

drop policy if exists experience_points_select_visible on experience_points;
create policy experience_points_select_visible
on experience_points for select to authenticated
using (
  exists (
    select 1 from experiences e
    where e.id = experience_points.experience_id
      and (
        e.user_id = auth.uid()
        or e.visibility = 'public'
        or (
          e.visibility = 'friends'
          and exists (
            select 1 from friendships f
            where f.status = 'accepted'
              and (
                (f.requester_id = auth.uid() and f.addressee_id = e.user_id)
                or (f.addressee_id = auth.uid() and f.requester_id = e.user_id)
              )
          )
        )
      )
  )
);
