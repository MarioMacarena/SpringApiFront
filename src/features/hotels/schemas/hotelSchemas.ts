import { z } from "zod";

const validNamePattern = /^[\p{L}\p{N}]+(?:[ '-][\p{L}\p{N}]+)*$/u;

const optionalText = (maxLength: number, label: string) =>
  z
    .string()
    .trim()
    .max(maxLength, `${label} must have ${maxLength} characters or fewer`);

export const hotelSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Name must have at least 3 characters")
    .max(100, "Name must have 100 characters or fewer")
    .regex(validNamePattern, "Use letters, numbers, spaces, apostrophes or hyphens"),
  description: z
    .string()
    .trim()
    .min(10, "Description must have at least 10 characters")
    .max(500, "Description must have 500 characters or fewer"),
  address: optionalText(150, "Address"),
  city: optionalText(80, "City"),
  country: optionalText(80, "Country"),
  stars: z.coerce
    .number()
    .int("Stars must be a whole number")
    .min(1, "Stars must be at least 1")
    .max(5, "Stars must be at most 5"),
  active: z.boolean(),
  categoryId: z.coerce.number().int().positive("Category is required"),
});

export type HotelFormValues = z.infer<typeof hotelSchema>;
