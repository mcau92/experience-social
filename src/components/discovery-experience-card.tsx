import Image from "next/image";
import Link from "next/link";
import { getDurationDays, type DiscoveryDifficulty } from "@/lib/domain/discovery";
import type { DiscoveryCardExperience } from "@/lib/domain/discovery-query";
import { getExperiencePhotoUrl } from "@/lib/domain/photo-url";

const difficultyLabels: Record<DiscoveryDifficulty, string> = {
  easy: "Facile",
  medium: "Media",
  hard: "Difficile",
};

export function DiscoveryExperienceCard({ experience }: { experience: DiscoveryCardExperience }) {
  const durationDays = getDurationDays(experience.start_date, experience.end_date);

  return (
    <article className="ui-card overflow-hidden">
      {experience.coverPhotoPath ? (
        <div className="relative aspect-[16/10] w-full bg-black/10">
          <Image
            src={getExperiencePhotoUrl(experience.coverPhotoPath)}
            alt={experience.title}
            fill
            sizes="(max-width: 640px) 100vw, 360px"
            className="object-cover"
          />
        </div>
      ) : null}

      <div className="space-y-3 p-4">
        <div>
          <p className="ui-muted text-xs">
            {experience.activity_type} · {experience.area_text}
          </p>
          <Link href={`/app/home/${experience.id}`} className="mt-1 block font-semibold hover:underline">
            {experience.title}
          </Link>
          <p className="ui-muted mt-1 text-xs">
            di {experience.author?.display_name ?? experience.author?.username ?? "Community"}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <span className="ui-border rounded-full border px-2 py-1">
            {durationDays} {durationDays === 1 ? "giorno" : "giorni"}
          </span>
          {experience.difficulty ? (
            <span className="ui-border rounded-full border px-2 py-1">
              Difficoltà {difficultyLabels[experience.difficulty]}
            </span>
          ) : null}
          {experience.overall_rating ? (
            <span className="ui-border rounded-full border px-2 py-1">{experience.overall_rating}/5</span>
          ) : null}
          {experience.verification_status === "verified" ? (
            <span className="ui-border rounded-full border px-2 py-1">Verificata</span>
          ) : null}
        </div>

        {experience.features.length ? (
          <p className="ui-muted line-clamp-1 text-xs">{experience.features.join(" · ")}</p>
        ) : null}
      </div>
    </article>
  );
}