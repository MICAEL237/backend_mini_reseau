import { z } from "zod";

export const CreateCommentSchema = z.object({
  content: z.string().trim().min(1, "Le commentaire est obligatoire").max(1000),
});

export const UpdateCommentSchema = z.object({
  content: z.string().trim().min(1, "Le commentaire est obligatoire").max(1000),
});

export type CreateCommentInput = z.infer<typeof CreateCommentSchema>;
export type UpdateCommentInput = z.infer<typeof UpdateCommentSchema>;
