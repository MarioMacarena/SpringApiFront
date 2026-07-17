import { api } from "@/shared/api/axios";
import type { Category, CategoryPayload } from "@/features/categories/types/categoryTypes";

export const categoryKeys = {
  all: ["categories"] as const,
  lists: () => [...categoryKeys.all, "list"] as const,
};

export const categoriesApi = {
  async list() {
    const { data } = await api.get<Category[]>("/api/categories");
    return data;
  },

  async create(payload: CategoryPayload) {
    const { data } = await api.post<Category>("/api/categories/add", payload);
    return data;
  },

  async update(id: number, payload: CategoryPayload) {
    const { data } = await api.put<Category>(`/api/categories/update/${id}`, payload);
    return data;
  },

  async remove(id: number) {
    await api.delete(`/api/categories/${id}`);
  },
};
