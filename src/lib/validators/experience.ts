import { z } from "zod";

export const experienceVisibilities = ["private", "friends", "public"] as const;

export const createExperienceSchema = z
  .object({
    title: z.string().trim().min(2, "Titolo troppo corto"),
    category: z.string().trim().min(2, "Categoria obbligatoria"),
    start_date: z.string().min(1, "Data inizio obbligatoria"),
    end_date: z.string().min(1, "Data fine obbligatoria"),
    location_text: z.string().trim().min(2, "Luogo obbligatorio"),
    notes: z.string().trim().optional(),
    visibility: z.enum(experienceVisibilities).default("private"),
    // Loose format check: the DB's uuid column type is the real guard, and
    // strict RFC4122 version-nibble validation rejects legit hand-seeded ids.
    shared_with_user_ids: z
      .array(z.string().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, "ID utente non valido"))
      .default([]),
  })
  .refine((value) => value.end_date >= value.start_date, {
    path: ["end_date"],
    message: "La data fine deve essere uguale o successiva alla data inizio",
  });

export type CreateExperienceInput = z.infer<typeof createExperienceSchema>;

export const completeExperienceSchema = z.object({
  overall_rating: z.coerce.number().int().min(1, "Voto obbligatorio").max(5, "Voto non valido"),
});
