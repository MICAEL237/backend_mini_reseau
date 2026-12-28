import { z } from "zod";

export const CreateCoiffureSchema = z.object({
  nom: z.string().trim().min(1).max(100).optional(),
  prix: z.coerce.number().positive("Le prix doit etre superieur a zero"),
});

export const UpdateCoiffureSchema = z.object({
  nom: z.string().trim().max(100).optional(),
  prix: z.coerce.number().positive("Le prix doit etre superieur a zero").optional(),
});
