import { describe, expect, it } from "vitest";
import { buildSearchProposals, getDurationDays, matchesSearchIntent, selectDiverseExperiences, type DiscoveryExperience } from "./discovery";
import { canonicalizeActivity, canonicalizeFeature } from "./discovery-taxonomy";
import { parseSearchIntent } from "./search-intent";

const baseExperience: DiscoveryExperience = {
  id: "one",
  user_id: "user-one",
  title: "Tre Cime e Rifugio Locatelli",
  activity_type: "trekking",
  difficulty: "medium",
  area_text: "Dolomiti",
  country_code: "IT",
  features: ["pranzo in baita", "panorama"],
  start_date: "2026-08-01",
  end_date: "2026-08-01",
  overall_rating: 5,
  notes: "Giro ad anello con sosta al rifugio.",
};

describe("discovery taxonomy", () => {
  it("normalizes activity and feature synonyms", () => {
    expect(canonicalizeActivity("escursione")).toBe("trekking");
    expect(canonicalizeFeature("pranzo in rifugio")).toBe("food.mountain-hut-meal");
  });
});

describe("SearchIntent", () => {
  it("parses repeated and comma-separated filters into canonical values", () => {
    expect(parseSearchIntent({
      activity: ["escursione", "cycling"],
      minDays: "1",
      maxDays: "3",
      difficulty: ["easy", "medium"],
      requiredFeature: "baita, panorama",
    })).toMatchObject({
      activityTypes: ["trekking", "cycling"],
      duration: { minDays: 1, maxDays: 3 },
      difficulties: ["easy", "medium"],
      requiredFeatures: ["food.mountain-hut-meal", "route.panorama"],
    });
  });

  it("rejects an inverted duration range", () => {
    expect(() => parseSearchIntent({ minDays: "4", maxDays: "2" })).toThrow(
      "La durata massima deve essere uguale o superiore alla minima",
    );
  });
});

describe("discovery matching", () => {
  it("calculates inclusive duration", () => {
    expect(getDurationDays("2026-08-01", "2026-08-03")).toBe(3);
  });

  it("matches multiple hard filters and synonym-aware keywords", () => {
    const intent = parseSearchIntent({
      q: "baita",
      activity: ["trekking", "cycling"],
      minDays: "1",
      maxDays: "2",
      difficulty: ["medium", "hard"],
      area: "dolomiti",
      requiredFeature: "pranzo in rifugio",
    });
    expect(matchesSearchIntent(baseExperience, intent)).toBe(true);
  });

  it("rejects excluded features", () => {
    expect(matchesSearchIntent(baseExperience, parseSearchIntent({ excludedFeature: "panorama" }))).toBe(false);
  });
});

describe("selectDiverseExperiences", () => {
  it("prefers different authors and areas before filling remaining slots", () => {
    const experiences = [
      baseExperience,
      { ...baseExperience, id: "two", area_text: "Dolomiti di Brenta" },
      { ...baseExperience, id: "three", user_id: "user-two", area_text: "Alpi Giulie" },
    ];
    expect(selectDiverseExperiences(experiences, 2).map((experience) => experience.id)).toEqual(["one", "three"]);
  });
});

describe("buildSearchProposals", () => {
  it("ranks community evidence and matched preferences", () => {
    const experiences = [
      baseExperience,
      { ...baseExperience, id: "two", user_id: "user-two", overall_rating: 4 },
      { ...baseExperience, id: "three", user_id: "user-three", title: "Lago di Sorapis", area_text: "Sorapis" },
    ];
    const proposals = buildSearchProposals(
      experiences,
      parseSearchIntent({ activity: "trekking", minDays: "1", maxDays: "1", preferredFeature: "panorama" }),
    );
    expect(proposals).toHaveLength(2);
    expect(proposals[0]).toMatchObject({
      title: "Tre Cime e Rifugio Locatelli",
      experienceCount: 2,
      averageRating: 4.5,
      preferredFeatureMatches: ["Panorama"],
    });
  });

  it("uses preferred features as a ranking boost, not as a hard filter", () => {
    const withoutPreference = { ...baseExperience, id: "without", area_text: "Alpi", features: [] };
    const withPreference = { ...baseExperience, id: "with", area_text: "Prealpi", overall_rating: 4 };
    const proposals = buildSearchProposals(
      [withoutPreference, withPreference],
      parseSearchIntent({ preferredFeature: "panorama" }),
    );

    expect(proposals).toHaveLength(2);
    expect(proposals[0].title).toBe(withPreference.title);
    expect(proposals[0].preferredFeatureMatches).toEqual(["Panorama"]);
  });
});
