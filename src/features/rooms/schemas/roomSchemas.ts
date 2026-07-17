import { z } from "zod";
import { roomTypes } from "@/features/rooms/types/roomTypes";

export const roomSchema = z.object({
  hotelId: z.coerce.number().int().positive("Hotel is required"),
  roomNumber: z
    .string()
    .trim()
    .min(1, "Room number is required")
    .max(20, "Room number must have 20 characters or fewer"),
  type: z.enum(roomTypes, "Room type is required"),
  pricePerNight: z.coerce
    .number()
    .min(0.01, "Price per night must be greater than zero"),
  capacity: z.coerce
    .number()
    .int("Capacity must be a whole number")
    .min(1, "Capacity must be at least 1"),
  available: z.boolean(),
});

export type RoomFormValues = z.infer<typeof roomSchema>;
