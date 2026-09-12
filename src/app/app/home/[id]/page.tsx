import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getFeedExperienceById } from "@/lib/domain/feed";
import { getExperiencePhotoUrl } from "@/lib/domain/photo-url";
import { getExperienceDayCount } from "@/lib/domain/experience-days";
import { ShareAvatarStack } from "@/components/share-avatar-stack";
import { ExperienceTabs } from "@/components/experience-tabs";
import { GeneralInfoReadOnly } from "@/components/general-info-read-only";
import { DayDetailReadOnly } from "@/components/day-detail-read-only";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string; returnTo?: string }>;
};

export default async function FeedExperienceDetailPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { tab, returnTo } = await searchParams;
  const activeTab = tab === "days" ? "days" : "general";
  const isSearchReturn = returnTo === "/app/search" || returnTo?.startsWith("/app/search?");
  const safeReturnTo = isSearchReturn && returnTo ? returnTo : "/app/home";
  const returnLabel = isSearchReturn ? "Torna alla ricerca" : "Torna alla home";

  const supabase = await createClient();
  const { experience } = await getFeedExperienceById(supabase, id);

  if (!experience) {
    notFound();
  }

  const { data: points } = await supabase
    .from("experience_points")
    .select("id, day_number, sort_order, type, title, time_label, location, note")
    .eq("experience_id", experience.id)
    .order("day_number", { ascending: true })
    .order("sort_order", { ascending: true });

  const dayCount = getExperienceDayCount(experience.start_date, experience.end_date);
  const basePath = `/app/home/${experience.id}`;

  return (
    <section className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <Link href={safeReturnTo} className="ui-link text-sm">
        ← {returnLabel}
      </Link>

      <div className="ui-card relative overflow-hidden">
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
          <h1 className="text-xl font-semibold">{experience.title}</h1>
          <p className="ui-muted text-xs">
            {experience.start_date} → {experience.end_date}
            {experience.overall_rating ? ` · Voto: ${experience.overall_rating}/5` : null}
          </p>
        </div>
      </div>

      <div>
        <ExperienceTabs
          basePath={basePath}
          activeTab={activeTab}
          persistentParams={{ returnTo: isSearchReturn ? safeReturnTo : undefined }}
        />

        <div className="ui-card ui-border rounded-tl-none border p-5">
          {activeTab === "general" ? (
            <GeneralInfoReadOnly experience={experience} />
          ) : (
            <DayDetailReadOnly dayCount={dayCount} points={points ?? []} />
          )}
        </div>
      </div>
    </section>
  );
}

