import { z } from "zod";

export const updateProfileSchema = z.object({
  display_name: z.string().trim().min(2, "Nome troppo corto").max(60, "Nome troppo lungo"),
  bio: z.string().trim().max(280, "Bio troppo lunga (max 280 caratteri)").optional(),
  avatar_url: z
    .string()
    .trim()
    .url("Inserisci un URL immagine valido")
    .optional()
    .or(z.literal("")),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
