"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createExperienceSchema, completeExperienceSchema } from "@/lib/validators/experience";
import { createExperiencePointSchema } from "@/lib/validators/experience-point";
import { isDayNumberInRange } from "@/lib/domain/experience-days";
import { canUploadPhotos, remainingPhotoSlots } from "@/lib/domain/experience-policy";

function redirectWithError(error: string) {
  redirect(`/app/experiences/new?error=${encodeURIComponent(error)}`);
}

function redirectToExperienceWithError(experienceId: string, error: string) {
  redirect(`/app/experiences/${experienceId}?error=${encodeURIComponent(error)}`);
}

export async function createExperience(formData: FormData) {
  const payload = {
    title: String(formData.get("title") ?? ""),
    category: String(formData.get("category") ?? ""),
    start_date: String(formData.get("start_date") ?? ""),
    end_date: String(formData.get("end_date") ?? ""),
    location_text: String(formData.get("location_text") ?? ""),
    notes: String(formData.get("notes") ?? "").trim() || undefined,
    visibility: String(formData.get("visibility") ?? "private"),
    shared_with_user_ids: formData.getAll("shared_with_user_ids").map(String).filter(Boolean),
  };

  const parsed = createExperienceSchema.safeParse(payload);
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

  const { data: inserted, error } = await supabase
    .from("experiences")
    .insert({
      user_id: user.id,
      title: data.title,
      category: data.category,
      start_date: data.start_date,
      end_date: data.end_date,
      location_text: data.location_text,
      notes: data.notes,
      visibility: data.visibility,
    })
    .select("id")
    .single();

  if (error || !inserted) {
    redirectWithError(error?.message ?? "Impossibile creare l'esperienza");
    return;
  }

  if (data.shared_with_user_ids.length) {
    const { error: shareError } = await supabase.from("experience_shares").insert(
      data.shared_with_user_ids.map((sharedWithUserId) => ({
        experience_id: inserted.id,
        shared_with_user_id: sharedWithUserId,
      })),
    );
    if (shareError) {
      redirectToExperienceWithError(inserted.id, shareError.message);
      return;
    }
  }

  redirect(`/app/experiences/${inserted.id}`);
}

export async function updateExperience(formData: FormData) {
  const experienceId = String(formData.get("experience_id") ?? "");

  const payload = {
    title: String(formData.get("title") ?? ""),
    category: String(formData.get("category") ?? ""),
    start_date: String(formData.get("start_date") ?? ""),
    end_date: String(formData.get("end_date") ?? ""),
    location_text: String(formData.get("location_text") ?? ""),
    notes: String(formData.get("notes") ?? "").trim() || undefined,
    visibility: String(formData.get("visibility") ?? "private"),
    shared_with_user_ids: formData.getAll("shared_with_user_ids").map(String).filter(Boolean),
  };

  const parsed = createExperienceSchema.safeParse(payload);
  if (!parsed.success) {
    redirectToExperienceWithError(experienceId, parsed.error.issues[0]?.message ?? "Dati non validi");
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

  const { error } = await supabase
    .from("experiences")
    .update({
      title: data.title,
      category: data.category,
      start_date: data.start_date,
      end_date: data.end_date,
      location_text: data.location_text,
      notes: data.notes,
      visibility: data.visibility,
    })
    .eq("id", experienceId)
    .eq("user_id", user.id);

  if (error) {
    redirectToExperienceWithError(experienceId, error.message);
    return;
  }

  // Simplest correct sync for MVP: replace the full share list rather than diffing it.
  await supabase.from("experience_shares").delete().eq("experience_id", experienceId);
  if (data.shared_with_user_ids.length) {
    const { error: shareError } = await supabase.from("experience_shares").insert(
      data.shared_with_user_ids.map((sharedWithUserId) => ({
        experience_id: experienceId,
        shared_with_user_id: sharedWithUserId,
      })),
    );
    if (shareError) {
      redirectToExperienceWithError(experienceId, shareError.message);
      return;
    }
  }

  redirect(`/app/experiences/${experienceId}`);
}

export async function createExperiencePoint(formData: FormData) {
  const experienceId = String(formData.get("experience_id") ?? "");

  const payload = {
    day_number: String(formData.get("day_number") ?? ""),
    type: String(formData.get("type") ?? ""),
    title: String(formData.get("title") ?? ""),
    time_label: String(formData.get("time_label") ?? "").trim() || undefined,
    location: String(formData.get("location") ?? "").trim() || undefined,
    note: String(formData.get("note") ?? "").trim() || undefined,
    rating: String(formData.get("rating") ?? "").trim() || undefined,
  };

  const parsed = createExperiencePointSchema.safeParse(payload);
  if (!parsed.success) {
    redirectToExperienceWithError(experienceId, parsed.error.issues[0]?.message ?? "Dati non validi");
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

  const { data: experience } = await supabase
    .from("experiences")
    .select("start_date, end_date")
    .eq("id", experienceId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!experience) {
    redirectToExperienceWithError(experienceId, "Esperienza non trovata");
    return;
  }

  if (!isDayNumberInRange(data.day_number, experience.start_date, experience.end_date)) {
    redirectToExperienceWithError(experienceId, "Il giorno indicato non rientra nella durata dell'esperienza");
    return;
  }

  const { count } = await supabase
    .from("experience_points")
    .select("id", { count: "exact", head: true })
    .eq("experience_id", experienceId)
    .eq("day_number", data.day_number);

  const { error } = await supabase.from("experience_points").insert({
    experience_id: experienceId,
    day_number: data.day_number,
    sort_order: count ?? 0,
    type: data.type,
    title: data.title,
    time_label: data.time_label,
    location: data.location,
    note: data.note,
    rating: data.rating,
  });

  if (error) {
    redirectToExperienceWithError(experienceId, error.message);
    return;
  }

  redirect(`/app/experiences/${experienceId}`);
}

export async function deleteExperiencePoint(formData: FormData) {
  const experienceId = String(formData.get("experience_id") ?? "");
  const pointId = String(formData.get("point_id") ?? "");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { error } = await supabase.from("experience_points").delete().eq("id", pointId);

  if (error) {
    redirectToExperienceWithError(experienceId, error.message);
    return;
  }

  redirect(`/app/experiences/${experienceId}`);
}

export async function addExperiencePhoto(formData: FormData) {
  const experienceId = String(formData.get("experience_id") ?? "");
  const file = formData.get("photo_file");

  if (!(file instanceof File) || file.size === 0) {
    redirectToExperienceWithError(experienceId, "Seleziona una foto da caricare");
    return;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: experience } = await supabase
    .from("experiences")
    .select("end_date")
    .eq("id", experienceId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!experience) {
    redirectToExperienceWithError(experienceId, "Esperienza non trovata");
    return;
  }

  if (!canUploadPhotos(new Date(), new Date(experience.end_date))) {
    redirectToExperienceWithError(experienceId, "Potrai caricare foto solo dal giorno successivo alla fine dell'esperienza");
    return;
  }

  const { count } = await supabase
    .from("experience_photos")
    .select("id", { count: "exact", head: true })
    .eq("experience_id", experienceId);

  if (remainingPhotoSlots(count ?? 0) <= 0) {
    redirectToExperienceWithError(experienceId, "Hai raggiunto il limite di 5 foto per questa esperienza");
    return;
  }

  const extension = file.name.split(".").pop() || "jpg";
  const path = `${experienceId}/${Date.now()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from("experience-photos")
    .upload(path, file, { contentType: file.type || undefined });

  if (uploadError) {
    redirectToExperienceWithError(experienceId, uploadError.message);
    return;
  }

  const { error } = await supabase.from("experience_photos").insert({
    experience_id: experienceId,
    user_id: user.id,
    storage_path: path,
    sort_order: count ?? 0,
  });

  if (error) {
    redirectToExperienceWithError(experienceId, error.message);
    return;
  }

  redirect(`/app/experiences/${experienceId}`);
}

export async function saveExperienceCompletion(formData: FormData) {
  const experienceId = String(formData.get("experience_id") ?? "");

  const parsed = completeExperienceSchema.safeParse({
    overall_rating: String(formData.get("overall_rating") ?? ""),
  });
  if (!parsed.success) {
    redirectToExperienceWithError(experienceId, parsed.error.issues[0]?.message ?? "Dati non validi");
    return;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: experience } = await supabase
    .from("experiences")
    .select("end_date, status")
    .eq("id", experienceId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!experience) {
    redirectToExperienceWithError(experienceId, "Esperienza non trovata");
    return;
  }

  // Already finalized: only the rating can change, no need to re-check the anti-FOMO date.
  if (experience.status !== "publishable" && !canUploadPhotos(new Date(), new Date(experience.end_date))) {
    redirectToExperienceWithError(experienceId, "Potrai completare l'esperienza solo dal giorno successivo alla fine");
    return;
  }

  const { error } = await supabase
    .from("experiences")
    .update({
      overall_rating: parsed.data.overall_rating,
      status: "publishable",
    })
    .eq("id", experienceId)
    .eq("user_id", user.id);

  if (error) {
    redirectToExperienceWithError(experienceId, error.message);
    return;
  }

  redirect(`/app/experiences/${experienceId}`);
}
