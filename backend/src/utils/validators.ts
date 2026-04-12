import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(4, 'Password must be at least 4 characters'),
  displayName: z
    .string()
    .min(2, 'Display name must be at least 2 characters')
    .max(50, 'Display name cannot exceed 50 characters'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const createSessionSchema = z.object({
  title: z.string().max(200).optional(),
});

export const updateSessionSchema = z.object({
  content: z.string(),
  keystrokeEvents: z.array(
    z.object({
      key: z.string(),
      eventType: z.enum(['keydown', 'keyup']),
      timestamp: z.number(),
      dwellTime: z.number().optional(),
      flightTime: z.number().optional(),
    })
  ),
  pasteEvents: z.array(
    z.object({
      timestamp: z.number(),
      charCount: z.number(),
      wordCount: z.number(),
      position: z.number(),
    })
  ),
  title: z.string().max(200).optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateSessionInput = z.infer<typeof createSessionSchema>;
export type UpdateSessionInput = z.infer<typeof updateSessionSchema>;
