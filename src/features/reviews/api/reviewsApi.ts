import { api } from "@/shared/api/axios";
import type { Review, ReviewsListParams } from "@/features/reviews/types/reviewTypes";

export const reviewKeys = {
  all: ["reviews"] as const,
  lists: () => [...reviewKeys.all, "list"] as const,
  list: (params: ReviewsListParams) => [...reviewKeys.lists(), params] as const,
};

export const reviewsApi = {
  async listByHotel(params: ReviewsListParams) {
    const { data } = await api.get<Review[]>(`/api/reviews/hotel/${params.hotelId}`);
    return data;
  },

  async remove(id: number) {
    await api.delete(`/api/reviews/${id}`);
  },
};
