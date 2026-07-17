import { api } from "@/shared/api/axios";
import type { Booking } from "@/features/bookings/types/bookingTypes";

export const bookingKeys = {
  all: ["bookings"] as const,
  lists: () => [...bookingKeys.all, "list"] as const,
};

export const bookingsApi = {
  async list() {
    const { data } = await api.get<Booking[]>("/api/bookings");
    return data;
  },

  async cancel(id: number) {
    const { data } = await api.patch<Booking>(`/api/bookings/${id}/cancel`);
    return data;
  },
};
