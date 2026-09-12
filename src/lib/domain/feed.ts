import type { SupabaseClient } from "@supabase/supabase-js";
import { getSharesByExperienceId, type SharedUser } from "@/lib/domain/experience-shares";

export type FeedPhoto = {
  id: string;
  storage_path: string;
  sort_order: number;
};

export type FeedAuthor = {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
};

export type FeedExperience = {
  id: string;
  user_id: string;
  title: string;
  category: string;
  location_text: string;
  notes: string | null;
  start_date: string;
  end_date: string;
  status: string;
  overall_rating: number | null;
  created_at: string;
  photos: FeedPhoto[];
  author: FeedAuthor | null;
  sharedWith: SharedUser[];
};

async function attachAuthors(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: SupabaseClient<any, any, any>,
  experiences: Omit<FeedExperience, "author" | "sharedWith">[],
): Promise<Omit<FeedExperience, "sharedWith">[]> {
  const userIds = [...new Set(experiences.map((experience) => experience.user_id))];

  if (userIds.length === 0) {
    return experiences.map((experience) => ({ ...experience, author: null }));
  }

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, username, display_name, avatar_url")
    .in("id", userIds);

  const profileById = new Map((profiles ?? []).map((profile) => [profile.id, profile]));

  return experiences.map((experience) => ({
    ...experience,
    author: profileById.get(experience.user_id) ?? null,
  }));
}

async function attachShares(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: SupabaseClient<any, any, any>,
  experiences: Omit<FeedExperience, "sharedWith">[],
): Promise<FeedExperience[]> {
  const sharesByExperienceId = await getSharesByExperienceId(
    supabase,
    experiences.map((experience) => experience.id),
  );

  return experiences.map((experience) => ({
    ...experience,
    sharedWith: sharesByExperienceId.get(experience.id) ?? [],
  }));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getFeedExperiences(supabase: SupabaseClient<any, any, any>, limit = 30) {
  const { data, error } = await supabase
    .from("experiences")
    .select(
      "id, user_id, title, category, location_text, notes, start_date, end_date, status, overall_rating, created_at, experience_photos(id, storage_path, sort_order)",
    )
    .eq("status", "publishable")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error || !data) {
    return { experiences: [] as FeedExperience[], error };
  }

  const normalized = data.map((experience) => ({
    ...experience,
    photos: [...(experience.experience_photos ?? [])].sort((a, b) => a.sort_order - b.sort_order),
  }));

  const withAuthors = await attachAuthors(supabase, normalized);
  const withShares = await attachShares(supabase, withAuthors);
  return { experiences: withShares, error: null };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getFeedExperienceById(supabase: SupabaseClient<any, any, any>, id: string) {
  const { data, error } = await supabase
    .from("experiences")
    .select(
      "id, user_id, title, category, location_text, notes, start_date, end_date, status, overall_rating, created_at, experience_photos(id, storage_path, sort_order)",
    )
    .eq("id", id)
    .eq("status", "publishable")
    .maybeSingle();

  if (error || !data) {
    return { experience: null as FeedExperience | null, error };
  }

  const normalized = {
    ...data,
    photos: [...(data.experience_photos ?? [])].sort((a, b) => a.sort_order - b.sort_order),
  };

  const [withAuthor] = await attachAuthors(supabase, [normalized]);
  const [withShares] = await attachShares(supabase, [withAuthor]);
  return { experience: withShares, error: null };
}
