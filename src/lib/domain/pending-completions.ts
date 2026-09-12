import type { SupabaseClient } from "@supabase/supabase-js";

export type PendingCompletionExperience = { id: string; title: string; end_date: string };

// Experiences past their end date that still need photos/rating before they can show up in the feed.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getPendingCompletionExperiences(supabase: SupabaseClient<any, any, any>, userId: string) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const { data } = await supabase
    .from("experiences")
    .select("id, title, end_date")
    .eq("user_id", userId)
    .neq("status", "publishable")
    .lt("end_date", todayIso)
    .order("end_date", { ascending: false });

  return (data ?? []) as PendingCompletionExperience[];
}
