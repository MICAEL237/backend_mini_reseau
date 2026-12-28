import { z } from "zod";

export const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format attendu: AAAA-MM-JJ");
const timeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Format attendu: HH:mm");

export const GetCreneauxByDateSchema = z.object({
  date: dateSchema,
});

export const CreateDisponibleSchema = z.object({
  date: dateSchema,
});

export const CreateCreneauSchema = z.object({
  heureDebut: timeSchema,
  heureFin: timeSchema,
});

export const CreateRendezVousSchema = z.object({
  dateId: z.string().uuid("Date invalide"),
  creneauId: z.string().uuid("Creneau invalide"),
  choixId: z.string().uuid("Choix invalide").optional(),
  lieu: z
    .string()
    .trim()
    .min(2, "Le lieu est trop court")
    .max(255, "Le lieu est trop long")
    .optional(),
});

export const AttachChoixSchema = z.object({
  coiffureId: z.string().uuid("Coiffure invalide"),
  prixPropose: z
    .number("Prix propose invalide")
    .positive("Le prix propose doit etre positif"),
});

export const UpdateRendezVousStatusSchema = z
  .object({
    status: z.enum(["valide", "confirmer", "refuser"], "Statut invalide"),
    commentaire: z
      .string()
      .trim()
      .max(1000, "Le commentaire est trop long")
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.status === "refuser" && !data.commentaire) {
      ctx.addIssue({
        code: "custom",
        path: ["commentaire"],
        message:
          "Le commentaire est obligatoire lorsqu'un rendez-vous est refuse",
      });
    }
  });
