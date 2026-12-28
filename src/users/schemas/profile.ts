import { z } from "zod";

export const UpdateProfileSchema = z.object({
  nom: z.string().trim().min(1).max(100).optional(),
  prenom: z.string().trim().max(255).optional(),
});
