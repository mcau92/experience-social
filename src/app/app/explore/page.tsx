import { createClient } from "@/lib/supabase/server";
import { getExploreExperiences } from "@/lib/domain/discovery-query";
import { DiscoveryExperienceCard } from "@/components/discovery-experience-card";

export default async function ExplorePage() {
  const supabase = await createClient();
  const { experiences, error } = await getExploreExperiences(supabase);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Esplora</h1>
        <p className="ui-muted mt-1 text-sm">
          Esperienze reali e diverse, completate dalla community.
        </p>
      </div>

      {error ? (
        <p className="ui-card p-4 text-sm text-[var(--danger)]">
          Esplora non è ancora disponibile: applica la migrazione discovery al database.
        </p>
      ) : null}

      {!error && !experiences.length ? (
        <p className="ui-card ui-muted p-4 text-sm">
          Nessuna esperienza è ancora eleggibile per Esplora.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {experiences.map((experience) => (
            <DiscoveryExperienceCard key={experience.id} experience={experience} />
          ))}
        </div>
      )}
    </section>
  );
}