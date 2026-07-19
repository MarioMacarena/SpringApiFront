import { api } from "@/shared/api/axios";
import type { UpdateUserRolesPayload, User } from "@/features/users/types/userTypes";

export const userKeys = {
  all: ["users"] as const,
  lists: () => [...userKeys.all, "list"] as const,
};

export const usersApi = {
  async list() {
    const { data } = await api.get<User[]>("/api/users");
    return data;
  },

  async updateRoles(id: number, payload: UpdateUserRolesPayload) {
    const { data } = await api.patch<User>(`/api/users/${id}/roles`, payload);
    return data;
  },
};
