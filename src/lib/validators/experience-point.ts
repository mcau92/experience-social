import { z } from "zod";

export const experiencePointTypes = [
  "flight",
  "transport",
  "accommodation",
  "restaurant",
  "bar",
  "activity",
  "trekking",
  "goal",
  "note",
  "other",
] as const;

export const experiencePointTypeLabels: Record<(typeof experiencePointTypes)[number], string> = {
  flight: "Volo",
  transport: "Trasporto",
  accommodation: "Alloggio",
  restaurant: "Ristorante",
  bar: "Bar",
  activity: "Attività",
  trekking: "Trekking",
  goal: "Obiettivo",
  note: "Nota libera",
  other: "Altro",
};

export const createExperiencePointSchema = z.object({
  day_number: z.coerce.number().int().min(1, "Giorno non valido"),
  type: z.enum(experiencePointTypes),
  title: z.string().trim().min(2, "Titolo troppo corto"),
  time_label: z.string().trim().optional(),
  location: z.string().trim().optional(),
  note: z.string().trim().optional(),
  rating: z.coerce.number().int().min(1).max(5).optional(),
});

export type CreateExperiencePointInput = z.infer<typeof createExperiencePointSchema>;
