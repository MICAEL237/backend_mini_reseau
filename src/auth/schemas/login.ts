import z from "zod";

export const LoginSchema = z.object({
  email: z.email("email invalide"),
  password: z.string().min(1, "mot de passe requis"),
});

export type loginType = z.infer<typeof LoginSchema>;
