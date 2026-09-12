import type { SupabaseClient } from "@supabase/supabase-js";

export type SharedUser = {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getSharesByExperienceId(supabase: SupabaseClient<any, any, any>, experienceIds: string[]) {
  const byExperienceId = new Map<string, SharedUser[]>();
  if (experienceIds.length === 0) {
    return byExperienceId;
  }

  // No direct FK links experience_shares to profiles (both only reference
  // auth.users), so PostgREST can't embed the join: fetch each separately.
  const { data: shares } = await supabase
    .from("experience_shares")
    .select("experience_id, shared_with_user_id")
    .in("experience_id", experienceIds);

  if (!shares?.length) {
    return byExperienceId;
  }

  const userIds = [...new Set(shares.map((share) => share.shared_with_user_id))];
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, username, display_name, avatar_url")
    .in("id", userIds);

  const profileById = new Map((profiles ?? []).map((profile) => [profile.id, profile as SharedUser]));

  for (const share of shares) {
    const profile = profileById.get(share.shared_with_user_id);
    if (!profile) continue;
    const existing = byExperienceId.get(share.experience_id) ?? [];
    existing.push(profile);
    byExperienceId.set(share.experience_id, existing);
  }

  return byExperienceId;
}
