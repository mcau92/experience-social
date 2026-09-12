import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getFeedExperiences } from "@/lib/domain/feed";
import { getExperiencePhotoUrl } from "@/lib/domain/photo-url";
import { getPendingCompletionExperiences } from "@/lib/domain/pending-completions";
import { ShareAvatarStack } from "@/components/share-avatar-stack";
import { CompletionBanner } from "@/components/completion-banner";

export default async function FeedPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { experiences } = await getFeedExperiences(supabase);
  const pendingExperiences = user ? await getPendingCompletionExperiences(supabase, user.id) : [];

  return (
    <section className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Home</h1>
        <p className="ui-muted mt-1 text-sm">
          Le esperienze pubbliche e degli amici, in ordine cronologico.
        </p>
      </div>

      <CompletionBanner experiences={pendingExperiences} className="sticky top-4 z-10" />

      {!experiences.length ? (
        <div className="ui-card ui-muted p-4 text-sm">Nessuna esperienza da mostrare per ora.</div>
      ) : (
        <ul className="flex flex-col gap-6">
          {experiences.map((experience) => (
            <li key={experience.id} className="ui-card relative overflow-hidden">
              <ShareAvatarStack users={experience.sharedWith} />
              <div className="flex items-center gap-3 p-4">
                <Link
                  href={experience.author?.username ? `/app/u/${experience.author.username}` : "#"}
                  className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-full bg-black/10"
                >
                  {experience.author?.avatar_url ? (
                    <Image
                      src={experience.author.avatar_url}
                      alt={experience.author.display_name ?? "Utente"}
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  ) : null}
                </Link>
                <div>
                  <Link
                    href={experience.author?.username ? `/app/u/${experience.author.username}` : "#"}
                    className="text-sm font-semibold hover:underline"
                  >
                    {experience.author?.display_name ?? "Utente"}
                  </Link>
                  <p className="ui-muted text-xs">
                    {experience.category} · {experience.location_text}
                  </p>
                </div>
              </div>

              {experience.photos.length > 0 ? (
                <div className="flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-4">
                  {experience.photos.map((photo) => (
                    <div
                      key={photo.id}
                      className="relative aspect-square w-36 flex-shrink-0 snap-center overflow-hidden rounded-xl sm:w-44"
                    >
                      <Image
                        src={getExperiencePhotoUrl(photo.storage_path)}
                        alt={experience.title}
                        fill
                        sizes="176px"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="space-y-2 p-4">
                <Link href={`/app/home/${experience.id}`} className="font-medium hover:underline">
                  {experience.title}
                </Link>
                {experience.notes ? (
                  <p className="ui-muted line-clamp-2 text-sm">{experience.notes}</p>
                ) : null}
                <p className="ui-muted text-xs">
                  {experience.start_date} → {experience.end_date}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

