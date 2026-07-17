import { api } from "@/shared/api/axios";
import type {
  Room,
  RoomPayload,
  RoomsListParams,
  UpdateRoomPayload,
} from "@/features/rooms/types/roomTypes";

export const roomKeys = {
  all: ["rooms"] as const,
  lists: () => [...roomKeys.all, "list"] as const,
  list: (params: RoomsListParams) => [...roomKeys.lists(), params] as const,
};

export const roomsApi = {
  async list(params: RoomsListParams = {}) {
    const endpoint = params.hotelId ? `/api/rooms/hotel/${params.hotelId}` : "/api/rooms";
    const { data } = await api.get<Room[]>(endpoint);
    return data;
  },

  async create(payload: RoomPayload) {
    const { data } = await api.post<Room>("/api/rooms", payload);
    return data;
  },

  async update(id: number, payload: UpdateRoomPayload) {
    const { data } = await api.put<Room>(`/api/rooms/${id}`, payload);
    return data;
  },

  async remove(id: number) {
    await api.delete(`/api/rooms/${id}`);
  },
};
