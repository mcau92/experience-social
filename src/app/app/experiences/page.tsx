import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getSharesByExperienceId } from "@/lib/domain/experience-shares";
import { getPendingCompletionExperiences } from "@/lib/domain/pending-completions";
import { canUploadPhotos } from "@/lib/domain/experience-policy";
import { ShareAvatarStack } from "@/components/share-avatar-stack";
import { CompletionBanner } from "@/components/completion-banner";

export default async function ExperiencesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("username, display_name, avatar_url, bio")
    .eq("id", user?.id ?? "")
    .maybeSingle();

  const { data: experiences } = await supabase
    .from("experiences")
    .select("id, title, category, start_date, end_date, location_text, status")
    .eq("user_id", user?.id ?? "")
    .order("start_date", { ascending: false });

  const sharesByExperienceId = await getSharesByExperienceId(
    supabase,
    (experiences ?? []).map((item) => item.id),
  );

  const pendingExperiences = user ? await getPendingCompletionExperiences(supabase, user.id) : [];

  return (
    <section className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Il mio profilo</h1>
          <p className="ui-muted text-sm">Visibile a tutti gli utenti del social.</p>
        </div>
        <div className="flex flex-shrink-0 items-center gap-3">
          <div className="text-right">
            <p className="text-sm font-semibold">{profile?.display_name ?? "Il tuo nome"}</p>
            {profile?.username ? <p className="ui-muted text-xs">@{profile.username}</p> : null}
          </div>
          <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-full bg-black/10">
            {profile?.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.avatar_url}
                alt={profile.display_name ?? "Foto profilo"}
                className="h-full w-full object-cover"
              />
            ) : null}
          </div>
          <Link
            href="/app/experiences/settings"
            aria-label="Impostazioni profilo"
            className="ui-btn-secondary flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full p-0 text-base"
          >
            ⚙️
          </Link>
        </div>
      </div>

      {profile?.bio ? <p className="ui-card ui-muted p-4 text-sm">{profile.bio}</p> : null}

      <CompletionBanner experiences={pendingExperiences} />

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Le mie esperienze</h2>
        <Link href="/app/experiences/new" className="ui-btn-primary text-sm">
          Pianifica nuova esperienza
        </Link>
      </div>

      {!experiences?.length ? (
        <div className="ui-card ui-muted p-4 text-sm">
          Nessuna esperienza ancora. Pianifica la prima.
        </div>
      ) : (
        <ul className="space-y-3">
          {experiences.map((item) => {
            const canComplete = item.status !== "publishable" && canUploadPhotos(new Date(), new Date(item.end_date));

            return (
              <li key={item.id} className="ui-card flex items-center justify-between gap-3 p-4">
                <div>
                  <Link href={`/app/experiences/${item.id}`} className="font-medium hover:underline">
                    {item.title}
                  </Link>
                  <p className="ui-muted mt-1 text-sm">
                    {item.category} · {item.location_text}
                  </p>
                  <p className="ui-muted mt-1 text-xs">
                    {item.start_date} → {item.end_date} · stato: {item.status}
                  </p>
                </div>
                <div className="flex flex-shrink-0 flex-col items-end gap-2">
                  <ShareAvatarStack users={sharesByExperienceId.get(item.id) ?? []} className="flex -space-x-2" />
                  {item.status === "publishable" ? (
                    <Link
                      href={`/app/experiences/${item.id}`}
                      className="ui-border rounded-full border px-3 py-1 text-xs font-medium"
                      title="Puoi ancora modificare foto e voto"
                    >
                      ✓ Completata
                    </Link>
                  ) : canComplete ? (
                    <Link href={`/app/experiences/${item.id}`} className="ui-btn-primary text-sm">
                      Completa attività
                    </Link>
                  ) : (
                    <Link href={`/app/experiences/${item.id}?tab=days`} className="ui-btn-secondary text-sm">
                      Gestisci giorni
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

