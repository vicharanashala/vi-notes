import z from "zod";

export const WritingSessionTimingSchema = z.object({
  keyDownAtMs: z.number().int().nonnegative(),
  keyUpAtMs: z.number().int().nonnegative(),
  holdDurationMs: z.number().int().nonnegative(),
  interKeyDelayMs: z.number().int().nonnegative().nullable().optional(),
});

export const WritingSessionPasteSchema = z.object({
  atMs: z.number().int().nonnegative(),
  pastedLength: z.number().int().nonnegative(),
});

export const WritingSessionUpsertSchema = z.object({
  status: z.enum(["active", "ended"]).default("active"),

  keystrokeTimings: z.array(WritingSessionTimingSchema).default([]),
  pasteEvents: z.array(WritingSessionPasteSchema).default([]),
  totalKeyPresses: z.number().int().nonnegative().default(0),
  totalKeyReleases: z.number().int().nonnegative().default(0),
  totalPastedCharacters: z.number().int().nonnegative().default(0),
  totalPastes: z.number().int().nonnegative().default(0),
});

export type WritingSessionUpsertSchemaType = z.infer<typeof WritingSessionUpsertSchema>;
