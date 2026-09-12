import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { buildSearchProposals, type DiscoveryDifficulty } from "@/lib/domain/discovery";
import { activityTaxonomy, getFeatureLabel } from "@/lib/domain/discovery-taxonomy";
import { hasSearchIntent, parseSearchIntent, type SearchQueryParams } from "@/lib/domain/search-intent";
import { getDiscoveryCatalog } from "@/lib/domain/discovery-query";

type PageProps = { searchParams: Promise<SearchQueryParams> };

const difficultyLabels: Record<DiscoveryDifficulty, string> = {
  easy: "Facile",
  medium: "Media",
  hard: "Difficile",
};

function getSearchHref(params: SearchQueryParams, nextLimit?: number) {
  const query = new URLSearchParams();
  for (const [key, rawValue] of Object.entries(params)) {
    if (nextLimit && key === "limit") continue;
    const values = Array.isArray(rawValue) ? rawValue : rawValue ? [rawValue] : [];
    values.forEach((value) => query.append(key, value));
  }
  if (nextLimit) query.set("limit", String(nextLimit));
  const queryString = query.toString();
  return queryString ? `/app/search?${queryString}` : "/app/search";
}

function getSingleValue(params: SearchQueryParams, key: string) {
  const value = params[key];
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function isSelected(params: SearchQueryParams, key: string, value: string) {
  const selected = params[key];
  return (Array.isArray(selected) ? selected : selected ? [selected] : []).includes(value);
}

export default async function SearchPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const intent = parseSearchIntent(params);
  const hasSearched = hasSearchIntent(intent);
  const resultLimit = Math.min(Math.max(Number(getSingleValue(params, "limit")) || 5, 5), 20);
  const supabase = await createClient();
  const { experiences, error } = await getDiscoveryCatalog(supabase);
  const proposals = hasSearched ? buildSearchProposals(experiences, intent) : [];
  const visibleProposals = proposals.slice(0, resultLimit);
  const returnTo = getSearchHref(params);

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Cerca</h1>
        <p className="ui-muted mt-1 text-sm">
          Combina filtri e parole: le proposte derivano da esperienze reali della community.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)]">
        <form method="get" className="ui-card space-y-5 p-5">
          <label className="grid gap-2 text-sm font-medium">
            Ricerca per parole
            <input name="q" defaultValue={getSingleValue(params, "q")} placeholder="es. trekking panoramico con baita" className="ui-input" />
            <span className="ui-muted text-xs">Titolo, area, attività, caratteristiche e descrizione.</span>
          </label>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Attività</legend>
            <div className="flex flex-wrap gap-2">
              {activityTaxonomy.map((activity) => (
                <label key={activity.slug} className="ui-border flex items-center gap-2 rounded-full border px-3 py-2 text-sm">
                  <input type="checkbox" name="activity" value={activity.slug} defaultChecked={isSelected(params, "activity", activity.slug)} />
                  {activity.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium">
              Durata minima
              <input type="number" min="1" max="365" name="minDays" defaultValue={getSingleValue(params, "minDays")} placeholder="giorni" className="ui-input" />
            </label>
            <label className="grid gap-2 text-sm font-medium">
              Durata massima
              <input type="number" min="1" max="365" name="maxDays" defaultValue={getSingleValue(params, "maxDays")} placeholder="giorni" className="ui-input" />
            </label>
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Difficoltà</legend>
            <div className="flex flex-wrap gap-2">
              {Object.entries(difficultyLabels).map(([value, label]) => (
                <label key={value} className="ui-border flex items-center gap-2 rounded-full border px-3 py-2 text-sm">
                  <input type="checkbox" name="difficulty" value={value} defaultChecked={isSelected(params, "difficulty", value)} />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium">
              Area
              <input name="area" defaultValue={getSingleValue(params, "area")} placeholder="es. Dolomiti" className="ui-input" />
            </label>
            <label className="grid gap-2 text-sm font-medium">
              Paese
              <input name="country" maxLength={2} defaultValue={getSingleValue(params, "country")} placeholder="es. IT" className="ui-input uppercase" />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="grid gap-2 text-sm font-medium">
              Deve includere
              <input name="requiredFeature" defaultValue={getSingleValue(params, "requiredFeature")} placeholder="es. pranzo in baita" className="ui-input" />
            </label>
            <label className="grid gap-2 text-sm font-medium">
              Preferibilmente
              <input name="preferredFeature" defaultValue={getSingleValue(params, "preferredFeature")} placeholder="es. panorama" className="ui-input" />
            </label>
            <label className="grid gap-2 text-sm font-medium">
              Da escludere
              <input name="excludedFeature" defaultValue={getSingleValue(params, "excludedFeature")} placeholder="es. famiglie" className="ui-input" />
            </label>
          </div>
          <p className="ui-muted text-xs">Puoi separare più caratteristiche con una virgola.</p>
          <button type="submit" className="ui-btn-primary w-full">Cerca proposte</button>
        </form>

        <aside className="ui-card h-fit space-y-3 p-5">
          <p className="text-sm font-semibold">Chiedi al planner</p>
          <p className="ui-muted text-sm">
            La ricerca naturale premium interpreterà tempo, luoghi obbligatori, preferenze e vincoli nello stesso motore.
          </p>
          <textarea disabled rows={5} placeholder="Ho quattro ore a Barcellona e voglio vedere la Sagrada Familia..." className="ui-input cursor-not-allowed opacity-60" />
          <button type="button" disabled className="ui-btn-secondary w-full cursor-not-allowed opacity-60">Disponibile con Premium</button>
        </aside>
      </div>

      {error ? <p className="ui-card p-4 text-sm text-[var(--danger)]">Cerca non è disponibile: verifica la migrazione discovery.</p> : null}

      {!error && hasSearched ? (
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold">Proposte dalla community</h2>
            <p className="ui-muted text-sm">
              {proposals.length
                ? `${proposals.length} proposte compatibili, ordinate per evidenza, preferenze e valutazione.`
                : "Nessuna proposta corrisponde a tutti i requisiti. Prova a spostare una caratteristica tra le preferenze."}
            </p>
          </div>

          {visibleProposals.map((proposal) => (
            <article key={proposal.id} className="ui-card space-y-3 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="ui-muted text-xs">{proposal.activityType} · {proposal.area}</p>
                  <h3 className="font-semibold">{proposal.title}</h3>
                </div>
                {proposal.averageRating ? <span className="ui-border rounded-full border px-2 py-1 text-xs">{proposal.averageRating}/5</span> : null}
              </div>
              <p className="text-sm">Proposta basata su {proposal.experienceCount} {proposal.experienceCount === 1 ? "esperienza" : "esperienze"} della community.</p>
              <p className="ui-muted text-xs">
                {proposal.durationDays} {proposal.durationDays === 1 ? "giorno" : "giorni"}
                {proposal.difficulty ? ` · difficoltà ${difficultyLabels[proposal.difficulty].toLowerCase()}` : ""}
                {proposal.features.length ? ` · ${proposal.features.map(getFeatureLabel).join(" · ")}` : ""}
              </p>
              {proposal.matchReasons.length ? (
                <ul className="flex flex-wrap gap-2">
                  {proposal.matchReasons.map((reason) => <li key={reason} className="ui-border rounded-full border px-2 py-1 text-xs">{reason}</li>)}
                </ul>
              ) : null}
              <Link href={`/app/home/${proposal.sourceExperienceIds[0]}?returnTo=${encodeURIComponent(returnTo)}`} className="ui-link text-sm">
                Vedi un&apos;esperienza che supporta la proposta
              </Link>
            </article>
          ))}

          {proposals.length > visibleProposals.length ? (
            <Link href={getSearchHref(params, resultLimit + 5)} className="ui-btn-secondary inline-block text-sm">Carica altri</Link>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
