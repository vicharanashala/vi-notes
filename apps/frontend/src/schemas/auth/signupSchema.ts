import z from "zod";

export const signupSchema = z
  .object({
    name: z.string().min(1, "Name is required.").max(48, "Name must be less than 48 characters."),
    email: z.email("Please enter a valid email address."),
    password: z
      .string()
      .min(1, "Please enter a password.")
      .min(8, "Password must be at least 8 characters long.")
      .max(32, "Password must be less than 32 characters long.")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter.")
      .regex(/[a-z]/, "Password must contain at least one lowercase letter.")
      .regex(/\d/, "Password must contain at least one number.")
      .regex(/[!@#$%^&*(),.?":{}|<>]/, "Password must contain at least one special character."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    error: "Passwords do not match.",
    path: ["confirmPassword"],
  });
