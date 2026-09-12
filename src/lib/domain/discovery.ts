import { canonicalizeActivity, canonicalizeFeature, expandKeywordTerms, getFeatureLabel } from "./discovery-taxonomy";
import type { SearchIntent } from "./search-intent";

export type DiscoveryDifficulty = "easy" | "medium" | "hard";

export type DiscoveryExperience = {
  id: string;
  user_id: string;
  title: string;
  activity_type: string;
  difficulty: DiscoveryDifficulty | null;
  area_text: string;
  country_code: string | null;
  features: string[];
  start_date: string;
  end_date: string;
  overall_rating: number | null;
  notes?: string | null;
};

export type SearchProposal = {
  id: string;
  title: string;
  activityType: string;
  difficulty: DiscoveryDifficulty | null;
  area: string;
  durationDays: number;
  features: string[];
  experienceCount: number;
  averageRating: number | null;
  sourceExperienceIds: string[];
  preferredFeatureMatches: string[];
  matchReasons: string[];
  score: number;
};

function normalize(value: string) {
  return value.trim().toLocaleLowerCase("it");
}

export function getDurationDays(startDate: string, endDate: string) {
  const start = Date.parse(`${startDate}T00:00:00Z`);
  const end = Date.parse(`${endDate}T00:00:00Z`);
  return Math.floor((end - start) / 86_400_000) + 1;
}

function getCanonicalFeatures(experience: DiscoveryExperience) {
  return experience.features.map(canonicalizeFeature);
}

function getKeywordMatches(experience: DiscoveryExperience, query: string) {
  const canonicalFeatures = getCanonicalFeatures(experience);
  const haystack = normalize(
    [experience.title, experience.activity_type, experience.area_text, experience.notes ?? "", ...experience.features].join(" "),
  );
  return expandKeywordTerms(query).filter(
    (term) => haystack.includes(term) || canonicalFeatures.includes(canonicalizeFeature(term)),
  );
}

export function matchesSearchIntent(experience: DiscoveryExperience, intent: SearchIntent) {
  const activity = canonicalizeActivity(experience.activity_type);
  if (intent.activityTypes.length && !intent.activityTypes.includes(activity)) return false;

  const durationDays = getDurationDays(experience.start_date, experience.end_date);
  if (intent.duration.minDays && durationDays < intent.duration.minDays) return false;
  if (intent.duration.maxDays && durationDays > intent.duration.maxDays) return false;
  if (intent.difficulties.length && (!experience.difficulty || !intent.difficulties.includes(experience.difficulty))) {
    return false;
  }
  if (intent.area && !normalize(experience.area_text).includes(normalize(intent.area))) return false;
  if (intent.countryCode && experience.country_code !== intent.countryCode) return false;

  const features = getCanonicalFeatures(experience);
  if (intent.requiredFeatures.some((feature) => !features.includes(feature))) return false;
  if (intent.excludedFeatures.some((feature) => features.includes(feature))) return false;
  if (intent.keywords && getKeywordMatches(experience, intent.keywords).length === 0) return false;

  return true;
}

export function selectDiverseExperiences(experiences: DiscoveryExperience[], limit: number) {
  const selected: DiscoveryExperience[] = [];
  const selectedIds = new Set<string>();
  const usedAuthors = new Set<string>();
  const usedAreas = new Set<string>();

  for (const experience of experiences) {
    const area = normalize(experience.area_text);
    if (usedAuthors.has(experience.user_id) || usedAreas.has(area)) continue;
    selected.push(experience);
    selectedIds.add(experience.id);
    usedAuthors.add(experience.user_id);
    usedAreas.add(area);
    if (selected.length === limit) return selected;
  }

  for (const experience of experiences) {
    if (selectedIds.has(experience.id)) continue;
    selected.push(experience);
    if (selected.length === limit) break;
  }

  return selected;
}

export function buildSearchProposals(experiences: DiscoveryExperience[], intent: SearchIntent) {
  const groups = new Map<string, DiscoveryExperience[]>();

  for (const experience of experiences) {
    if (!matchesSearchIntent(experience, intent)) continue;
    const durationDays = getDurationDays(experience.start_date, experience.end_date);
    const key = [
      canonicalizeActivity(experience.activity_type),
      normalize(experience.area_text),
      experience.difficulty ?? "unknown",
      durationDays,
    ].join("|");
    groups.set(key, [...(groups.get(key) ?? []), experience]);
  }

  return [...groups.entries()]
    .map(([id, groupedExperiences]): SearchProposal => {
      const [representative] = [...groupedExperiences].sort(
        (left, right) => (right.overall_rating ?? 0) - (left.overall_rating ?? 0),
      );
      if (!representative) throw new Error("Search proposal group cannot be empty");
      const ratings = groupedExperiences.flatMap((experience) =>
        experience.overall_rating === null ? [] : [experience.overall_rating],
      );
      const features = [...new Set(groupedExperiences.flatMap((experience) => experience.features))];
      const canonicalFeatures = [...new Set(features.map(canonicalizeFeature))];
      const preferredFeatureMatches = intent.preferredFeatures
        .filter((feature) => canonicalFeatures.includes(feature))
        .map(getFeatureLabel);
      const keywordMatchCount = intent.keywords
        ? Math.max(...groupedExperiences.map((experience) => getKeywordMatches(experience, intent.keywords ?? "").length))
        : 0;
      const averageRating = ratings.length
        ? Math.round((ratings.reduce((total, rating) => total + rating, 0) / ratings.length) * 10) / 10
        : null;
      const matchReasons = [
        intent.activityTypes.length ? "Attività compatibile" : null,
        intent.area ? `Area: ${representative.area_text}` : null,
        intent.requiredFeatures.length ? "Include tutte le caratteristiche richieste" : null,
        preferredFeatureMatches.length ? `Preferenze: ${preferredFeatureMatches.join(", ")}` : null,
        keywordMatchCount ? "Corrisponde alle parole cercate" : null,
      ].filter((reason): reason is string => Boolean(reason));

      return {
        id,
        title: representative.title,
        activityType: representative.activity_type,
        difficulty: representative.difficulty,
        area: representative.area_text,
        durationDays: getDurationDays(representative.start_date, representative.end_date),
        features,
        experienceCount: groupedExperiences.length,
        averageRating,
        sourceExperienceIds: groupedExperiences.map((experience) => experience.id),
        preferredFeatureMatches,
        matchReasons,
        score: groupedExperiences.length * 10 + (averageRating ?? 0) + preferredFeatureMatches.length * 3 + keywordMatchCount,
      };
    })
    .sort((left, right) => right.score - left.score);
}