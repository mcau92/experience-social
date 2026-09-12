export const activityTaxonomy = [
  { slug: "trekking", label: "Trekking", aliases: ["escursione", "camminata", "hiking"] },
  { slug: "travel", label: "Viaggio", aliases: ["viaggio", "vacanza", "tour"] },
  { slug: "city", label: "Esperienza urbana", aliases: ["citta", "città", "city break", "urbano"] },
  { slug: "cycling", label: "Ciclismo", aliases: ["ciclismo", "bici", "bicicletta", "bike"] },
  { slug: "kayak", label: "Kayak", aliases: ["canoa"] },
  { slug: "sup", label: "SUP", aliases: ["paddle", "paddleboard"] },
] as const;

export const featureTaxonomy = [
  {
    slug: "food.mountain-hut-meal",
    label: "Pranzo in baita",
    aliases: ["pranzo in rifugio", "mangiare in baita", "malga", "baita"],
  },
  { slug: "food.restaurant", label: "Ristorante", aliases: ["ristoranti", "pranzo", "cena"] },
  { slug: "food.tapas", label: "Tapas", aliases: ["ristorante tapas", "tapas bar"] },
  { slug: "route.loop", label: "Percorso ad anello", aliases: ["anello", "giro ad anello"] },
  { slug: "route.panorama", label: "Panorama", aliases: ["panoramico", "vista"] },
  { slug: "stay.mountain-hut", label: "Rifugio", aliases: ["rifugio alpino"] },
  { slug: "audience.family", label: "Adatto alle famiglie", aliases: ["famiglie", "bambini"] },
  { slug: "interest.culture", label: "Cultura", aliases: ["arte", "musei", "storia"] },
  { slug: "setting.outdoor", label: "Outdoor", aliases: ["natura", "all'aperto"] },
] as const;

function normalize(value: string) {
  return value.trim().toLocaleLowerCase("it");
}

export function canonicalizeActivity(value: string) {
  const normalized = normalize(value);
  const match = activityTaxonomy.find(
    (activity) => activity.slug === normalized || normalize(activity.label) === normalized || activity.aliases.some((alias) => normalize(alias) === normalized),
  );
  return match?.slug ?? normalized;
}

export function canonicalizeFeature(value: string) {
  const normalized = normalize(value);
  const match = featureTaxonomy.find(
    (feature) => feature.slug === normalized || normalize(feature.label) === normalized || feature.aliases.some((alias) => normalize(alias) === normalized),
  );
  return match?.slug ?? normalized;
}

export function getFeatureLabel(slug: string) {
  return featureTaxonomy.find((feature) => feature.slug === slug)?.label ?? slug;
}

export function expandKeywordTerms(query: string) {
  const normalized = normalize(query);
  const terms = new Set(normalized.split(/\s+/).filter((term) => term.length >= 2));

  for (const activity of activityTaxonomy) {
    const vocabulary = [activity.slug, activity.label, ...activity.aliases].map(normalize);
    if (vocabulary.some((term) => normalized.includes(term))) vocabulary.forEach((term) => terms.add(term));
  }
  for (const feature of featureTaxonomy) {
    const vocabulary = [feature.slug, feature.label, ...feature.aliases].map(normalize);
    if (vocabulary.some((term) => normalized.includes(term))) vocabulary.forEach((term) => terms.add(term));
  }

  return [...terms];
}