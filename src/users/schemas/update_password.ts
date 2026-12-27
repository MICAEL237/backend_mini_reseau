import z from "zod";

export const UpdatePasswordSchema = z.object({
  oldPassword: z.string().min(1, "Mot de passe actuel requis"),
  newPassword: z
    .string()
    .min(4, "Le nouveau mot de passe doit contenir au moins 4 caracteres"),
});

export type UpdatePasswordType = z.infer<typeof UpdatePasswordSchema>;
