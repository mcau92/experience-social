import Link from "next/link";
import type { PendingCompletionExperience } from "@/lib/domain/pending-completions";

// Persistent (non-dismissible) reminder box, unlike the one-off login popup.
export function CompletionBanner({
  experiences,
  className = "",
}: {
  experiences: PendingCompletionExperience[];
  className?: string;
}) {
  if (!experiences.length) return null;

  return (
    <div className={`ui-card space-y-3 border-l-4 border-l-[var(--primary)] p-4 ${className}`}>
      <p className="text-sm font-semibold">
        {experiences.length === 1
          ? "Hai un'esperienza da completare"
          : `Hai ${experiences.length} esperienze da completare`}
      </p>
      <p className="ui-muted text-sm">
        Aggiungi foto e un voto per farle comparire nella home.
      </p>
      <ul className="flex flex-wrap gap-2">
        {experiences.map((experience) => (
          <li key={experience.id}>
            <Link href={`/app/experiences/${experience.id}`} className="ui-btn-secondary text-sm">
              Completa &quot;{experience.title}&quot;
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
