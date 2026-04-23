import z from "zod";

export const UpdateNotesSchema = z.object({
  title: z.string().max(255, "Title must be less than 255 characters"),
  content: z.string().optional(),
  wordCount: z.number().int().nonnegative().optional(),
  tags: z.array(z.string()).optional(),
});

export type UpdateNotesSchemaType = z.infer<typeof UpdateNotesSchema>;
