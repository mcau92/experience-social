"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updateProfileSchema } from "@/lib/validators/profile";

function redirectWithError(error: string) {
  redirect(`/app/experiences/settings?error=${encodeURIComponent(error)}`);
}

export async function updateProfile(formData: FormData) {
  const payload = {
    display_name: String(formData.get("display_name") ?? ""),
    bio: String(formData.get("bio") ?? "").trim() || undefined,
    avatar_url: String(formData.get("avatar_url") ?? "").trim(),
  };

  const parsed = updateProfileSchema.safeParse(payload);
  if (!parsed.success) {
    redirectWithError(parsed.error.issues[0]?.message ?? "Dati non validi");
    return;
  }
  const data = parsed.data;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  let avatarUrl = data.avatar_url || null;

  const avatarFile = formData.get("avatar_file");
  if (avatarFile instanceof File && avatarFile.size > 0) {
    const extension = avatarFile.name.split(".").pop() || "jpg";
    const path = `${user.id}/avatar-${Date.now()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(path, avatarFile, { upsert: true, contentType: avatarFile.type || undefined });

    if (uploadError) {
      redirectWithError(uploadError.message);
      return;
    }

    avatarUrl = supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl;
  }

  // Signup never creates a profiles row, so upsert instead of update: the
  // first save for a new user would otherwise silently match zero rows.
  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    display_name: data.display_name,
    bio: data.bio ?? null,
    avatar_url: avatarUrl,
  });

  if (error) {
    redirectWithError(error.message);
    return;
  }

  redirect("/app/experiences");
}
