import type { SupabaseClient } from "@supabase/supabase-js";
import { selectDiverseExperiences, type DiscoveryExperience } from "@/lib/domain/discovery";

export type DiscoveryAuthor = {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
};

export type DiscoveryCardExperience = DiscoveryExperience & {
  notes: string | null;
  source_type: "community" | "editorial";
  verification_status: "unverified" | "reviewed" | "verified";
  author: DiscoveryAuthor | null;
  coverPhotoPath: string | null;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getDiscoveryCatalog(supabase: SupabaseClient<any, any, any>, limit = 100) {
  const { data, error } = await supabase
    .from("experiences")
    .select(
      "id, user_id, title, activity_type, difficulty, area_text, country_code, features, start_date, end_date, overall_rating, notes, source_type, verification_status, experience_photos(storage_path, sort_order)",
    )
    .eq("visibility", "public")
    .eq("status", "publishable")
    .in("discovery_status", ["eligible", "featured"])
    .order("overall_rating", { ascending: false, nullsFirst: false })
    .limit(limit);

  if (error || !data) {
    return { experiences: [] as DiscoveryCardExperience[], error };
  }

  const userIds = [...new Set(data.map((experience) => experience.user_id))];
  const { data: profiles } = userIds.length
    ? await supabase.from("profiles").select("id, username, display_name, avatar_url").in("id", userIds)
    : { data: [] };
  const profileById = new Map((profiles ?? []).map((profile) => [profile.id, profile]));

  const experiences = data.map((experience) => {
    const photos = [...(experience.experience_photos ?? [])].sort(
      (left, right) => left.sort_order - right.sort_order,
    );
    return {
      ...experience,
      activity_type: experience.activity_type ?? "esperienza",
      area_text: experience.area_text ?? "Area non specificata",
      features: experience.features ?? [],
      notes: experience.notes,
      author: profileById.get(experience.user_id) ?? null,
      coverPhotoPath: photos[0]?.storage_path ?? null,
    } as DiscoveryCardExperience;
  });

  return { experiences, error: null };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getExploreExperiences(supabase: SupabaseClient<any, any, any>, limit = 18) {
  const { experiences, error } = await getDiscoveryCatalog(supabase, Math.max(limit * 4, 40));
  return { experiences: selectDiverseExperiences(experiences, limit) as DiscoveryCardExperience[], error };
}