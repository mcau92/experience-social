import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  createExperiencePoint,
  deleteExperiencePoint,
  addExperiencePhoto,
  saveExperienceCompletion,
  updateExperience,
} from "@/app/app/experiences/actions";
import { getExperienceDayCount } from "@/lib/domain/experience-days";
import { canUploadPhotos, remainingPhotoSlots } from "@/lib/domain/experience-policy";
import { getExperiencePhotoUrl } from "@/lib/domain/photo-url";
import { getSharesByExperienceId } from "@/lib/domain/experience-shares";
import { experiencePointTypeLabels, experiencePointTypes } from "@/lib/validators/experience-point";
import { ExperienceForm } from "@/app/app/experiences/experience-form";
import { ExperienceTabs } from "@/components/experience-tabs";
import { GeneralInfoReadOnly } from "@/components/general-info-read-only";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; tab?: string }>;
};

export default async function ExperienceDetailPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { error, tab } = await searchParams;
  const activeTab = tab === "days" ? "days" : "general";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: experience } = await supabase
    .from("experiences")
    .select("id, title, category, start_date, end_date, location_text, notes, visibility, status, overall_rating")
    .eq("id", id)
    .eq("user_id", user?.id ?? "")
    .maybeSingle();

  if (!experience) {
    notFound();
  }

  const { data: points } = await supabase
    .from("experience_points")
    .select("id, day_number, sort_order, type, title, time_label, location, note, rating")
    .eq("experience_id", experience.id)
    .order("day_number", { ascending: true })
    .order("sort_order", { ascending: true });

  const { data: photos } = await supabase
    .from("experience_photos")
    .select("id, storage_path")
    .eq("experience_id", experience.id)
    .order("sort_order", { ascending: true });

  const sharesByExperienceId = await getSharesByExperienceId(supabase, [experience.id]);
  const sharedUsers = sharesByExperienceId.get(experience.id) ?? [];

  const dayCount = getExperienceDayCount(experience.start_date, experience.end_date);
  const days = Array.from({ length: dayCount }, (_, index) => index + 1);
  const isLocked = experience.status === "publishable";
  const canFinalize = canUploadPhotos(new Date(), new Date(experience.end_date));
  const photoSlotsLeft = remainingPhotoSlots(photos?.length ?? 0);
  const basePath = `/app/experiences/${experience.id}`;

  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{experience.title}</h1>
        <Link href="/app/experiences" className="ui-link text-sm">
          Torna alla lista
        </Link>
      </div>
      <p className="ui-muted text-sm">
        {experience.location_text} · {experience.start_date} → {experience.end_date}
        {isLocked ? " · Completata ✓" : null}
      </p>

      {error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>
      ) : null}

      {canFinalize ? (
        <div className="ui-card space-y-4 p-5">
          <h2 className="text-lg font-semibold">Foto e completamento</h2>

          {photos?.length ? (
            <ul className="flex flex-wrap gap-2">
              {photos.map((photo) => (
                <li key={photo.id} className="relative h-20 w-20 overflow-hidden rounded-lg bg-black/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={getExperiencePhotoUrl(photo.storage_path)} alt="" className="h-full w-full object-cover" />
                </li>
              ))}
            </ul>
          ) : null}

          {photoSlotsLeft > 0 ? (
            <form action={addExperiencePhoto} className="grid gap-2">
              <input type="hidden" name="experience_id" value={experience.id} />
              <label htmlFor="photo_file" className="text-sm font-medium">
                Aggiungi foto ({photoSlotsLeft} rimanenti)
              </label>
              <input id="photo_file" name="photo_file" type="file" accept="image/*" required className="ui-input" />
              <button type="submit" className="ui-btn-secondary text-sm">
                Carica foto
              </button>
            </form>
          ) : (
            <p className="ui-muted text-sm">Hai raggiunto il limite di 5 foto.</p>
          )}

          <form action={saveExperienceCompletion} className="grid gap-2">
            <input type="hidden" name="experience_id" value={experience.id} />
            <label htmlFor="overall_rating" className="text-sm font-medium">
              Voto complessivo
            </label>
            <select
              id="overall_rating"
              name="overall_rating"
              required
              defaultValue={experience.overall_rating ?? ""}
              className="ui-input"
            >
              <option value="" disabled>
                Scegli un voto
              </option>
              {[1, 2, 3, 4, 5].map((value) => (
                <option key={value} value={value}>
                  {value} / 5
                </option>
              ))}
            </select>
            <button type="submit" className="ui-btn-primary text-sm">
              {isLocked ? "Aggiorna voto" : "Completa esperienza"}
            </button>
          </form>
        </div>
      ) : null}

      <div>
        <ExperienceTabs basePath={basePath} activeTab={activeTab} />

        <div className="ui-card ui-border rounded-tl-none border p-5">
          {activeTab === "general" ? (
            isLocked ? (
              <GeneralInfoReadOnly
                experience={experience}
                sharedUsers={sharedUsers}
                showVisibility
                showSharedWith
                footerNote="Questa esperienza è completata: questi dati non sono più modificabili."
              />
            ) : (
              <ExperienceForm
                action={updateExperience}
                submitLabel="Salva modifiche"
                experienceId={experience.id}
                defaultValues={{
                  title: experience.title,
                  category: experience.category,
                  start_date: experience.start_date,
                  end_date: experience.end_date,
                  location_text: experience.location_text,
                  notes: experience.notes ?? undefined,
                  visibility: experience.visibility,
                }}
                sharedUsers={sharedUsers}
              />
            )
          ) : isLocked ? (
            <p className="ui-muted text-sm">
              Questa esperienza è stata completata: i giorni e i dettagli non sono più modificabili.
            </p>
          ) : (
            <div className="space-y-6">
              {days.map((dayNumber) => {
                const dayPoints = points?.filter((point) => point.day_number === dayNumber) ?? [];

                return (
                  <div key={dayNumber} className="space-y-4">
                    {dayCount > 1 ? <h3 className="text-sm font-semibold">Giorno {dayNumber}</h3> : null}

                    {dayPoints.length ? (
                      <ul className="space-y-2">
                        {dayPoints.map((point) => (
                          <li
                            key={point.id}
                            className="ui-border flex items-start justify-between gap-3 border-b pb-2 last:border-b-0 last:pb-0"
                          >
                            <div>
                              <p className="text-sm font-medium">
                                {experiencePointTypeLabels[point.type as keyof typeof experiencePointTypeLabels] ??
                                  point.type}
                                {point.time_label ? ` · ${point.time_label}` : ""}
                              </p>
                              <p className="text-sm">{point.title}</p>
                              {point.location ? <p className="ui-muted text-xs">{point.location}</p> : null}
                              {point.note ? <p className="ui-muted text-xs">{point.note}</p> : null}
                            </div>
                            <form action={deleteExperiencePoint}>
                              <input type="hidden" name="experience_id" value={experience.id} />
                              <input type="hidden" name="point_id" value={point.id} />
                              <button type="submit" className="ui-link text-xs text-[var(--danger)]">
                                Rimuovi
                              </button>
                            </form>
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    <form action={createExperiencePoint} className="grid gap-2 sm:grid-cols-2">
                      <input type="hidden" name="experience_id" value={experience.id} />
                      <input type="hidden" name="day_number" value={dayNumber} />

                      <select name="type" required className="ui-input" defaultValue="">
                        <option value="" disabled>
                          Tipo di step
                        </option>
                        {experiencePointTypes.map((type) => (
                          <option key={type} value={type}>
                            {experiencePointTypeLabels[type]}
                          </option>
                        ))}
                      </select>
                      <input name="title" placeholder="Cosa succede?" required className="ui-input" />
                      <input name="time_label" placeholder="Orario (es. 11:00)" className="ui-input" />
                      <input name="location" placeholder="Luogo" className="ui-input" />
                      <input name="note" placeholder="Nota" className="ui-input sm:col-span-2" />

                      <button type="submit" className="ui-btn-secondary text-sm sm:col-span-2">
                        + Aggiungi step
                      </button>
                    </form>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
