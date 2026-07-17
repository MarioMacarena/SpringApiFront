import { api } from "@/shared/api/axios";
import type {
  Hotel,
  HotelPayload,
  HotelsListParams,
  PageResponse,
  UpdateHotelPayload,
} from "@/features/hotels/types/hotelTypes";

export const hotelKeys = {
  all: ["hotels"] as const,
  lists: () => [...hotelKeys.all, "list"] as const,
  list: (params: HotelsListParams) => [...hotelKeys.lists(), params] as const,
};

export const hotelsApi = {
  async list(params: HotelsListParams) {
    const { data } = await api.get<PageResponse<Hotel>>("/api/hotels", {
      params,
    });
    return data;
  },

  async create(payload: HotelPayload) {
    const { data } = await api.post<Hotel>("/api/hotels/add", payload);
    return data;
  },

  async update(id: number, payload: UpdateHotelPayload) {
    const { data } = await api.put<Hotel>(`/api/hotels/update/${id}`, payload);
    return data;
  },

  async remove(id: number) {
    await api.delete(`/api/hotels/${id}`);
  },
};
