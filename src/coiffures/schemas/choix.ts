import { z } from "zod";

export const CreateChoixSchema = z.object({
  coiffureId: z.string().uuid("Coiffure invalide"),
  prixPropose: z.coerce.number().positive("Le prix propose doit etre superieur a zero"),
});
