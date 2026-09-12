import { z } from "zod";
import { canonicalizeActivity, canonicalizeFeature } from "./discovery-taxonomy";

export const discoveryDifficulties = ["easy", "medium", "hard"] as const;

export const searchIntentSchema = z
  .object({
    keywords: z.string().trim().max(200).optional(),
    activityTypes: z.array(z.string().trim().min(1)).max(10).default([]),
    area: z.string().trim().max(100).optional(),
    countryCode: z.string().trim().length(2).toUpperCase().optional(),
    duration: z
      .object({
        minDays: z.number().int().min(1).max(365).optional(),
        maxDays: z.number().int().min(1).max(365).optional(),
        maxHours: z.number().positive().max(720).optional(),
      })
      .default({}),
    difficulties: z.array(z.enum(discoveryDifficulties)).max(3).default([]),
    requiredFeatures: z.array(z.string().trim().min(1)).max(20).default([]),
    preferredFeatures: z.array(z.string().trim().min(1)).max(20).default([]),
    excludedFeatures: z.array(z.string().trim().min(1)).max(20).default([]),
  })
  .refine(
    (intent) => !intent.duration.minDays || !intent.duration.maxDays || intent.duration.minDays <= intent.duration.maxDays,
    { path: ["duration", "maxDays"], message: "La durata massima deve essere uguale o superiore alla minima" },
  );

export type SearchIntent = z.infer<typeof searchIntentSchema>;

export type SearchQueryParams = Record<string, string | string[] | undefined>;

function values(params: SearchQueryParams, key: string) {
  const value = params[key];
  return (Array.isArray(value) ? value : value ? [value] : [])
    .flatMap((item) => item.split(","))
    .map((item) => item.trim())
    .filter(Boolean);
}

function positiveInteger(value: string | string[] | undefined) {
  const candidate = Array.isArray(value) ? value[0] : value;
  const parsed = Number(candidate);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

export function parseSearchIntent(params: SearchQueryParams): SearchIntent {
  const difficulties = values(params, "difficulty").filter((value) =>
    discoveryDifficulties.includes(value as (typeof discoveryDifficulties)[number]),
  ) as SearchIntent["difficulties"];

  return searchIntentSchema.parse({
    keywords: values(params, "q")[0] || undefined,
    activityTypes: values(params, "activity").map(canonicalizeActivity),
    area: values(params, "area")[0] || undefined,
    countryCode: values(params, "country")[0] || undefined,
    duration: {
      minDays: positiveInteger(params.minDays),
      maxDays: positiveInteger(params.maxDays),
      maxHours: positiveInteger(params.maxHours),
    },
    difficulties,
    requiredFeatures: values(params, "requiredFeature").map(canonicalizeFeature),
    preferredFeatures: values(params, "preferredFeature").map(canonicalizeFeature),
    excludedFeatures: values(params, "excludedFeature").map(canonicalizeFeature),
  });
}

export function hasSearchIntent(intent: SearchIntent) {
  return Boolean(
    intent.keywords ||
      intent.activityTypes.length ||
      intent.area ||
      intent.countryCode ||
      intent.duration.minDays ||
      intent.duration.maxDays ||
      intent.duration.maxHours ||
      intent.difficulties.length ||
      intent.requiredFeatures.length ||
      intent.preferredFeatures.length ||
      intent.excludedFeatures.length,
  );
}