import { z } from "zod";

export const CreatePublicationSchema = z.object({
  description: z.string().trim().min(1).optional(),
});

export type CreatePublicationInput = z.infer<typeof CreatePublicationSchema>;
