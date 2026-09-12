import { getSupabaseEnv } from "@/lib/supabase/env";

const BUCKET = "experience-photos";

export function getExperiencePhotoUrl(storagePath: string) {
  if (storagePath.startsWith("http://") || storagePath.startsWith("https://")) {
    return storagePath;
  }

  const { url } = getSupabaseEnv();
  return `${url}/storage/v1/object/public/${BUCKET}/${storagePath}`;
}
