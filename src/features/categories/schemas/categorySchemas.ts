import { z } from "zod";

const validNamePattern = /^[\p{L}\p{N}]+(?:[ '-][\p{L}\p{N}]+)*$/u;

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Name must have at least 3 characters")
    .max(50, "Name must have 50 characters or fewer")
    .regex(validNamePattern, "Use letters, numbers, spaces, apostrophes or hyphens"),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;
