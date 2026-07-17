import type { AxiosRequestConfig } from "axios";
import { api } from "@/shared/api/axios";
import type { AuthTokenResponse, LoginCredentials } from "@/features/auth/types/authTypes";

const skipAuthRefreshConfig = {
  skipAuthRefresh: true,
} as AxiosRequestConfig & { skipAuthRefresh: true };

export const authApi = {
  async login(credentials: LoginCredentials) {
    const { data } = await api.post<AuthTokenResponse>(
      "/api/auth/login",
      credentials,
      skipAuthRefreshConfig,
    );

    return data;
  },

  async refresh() {
    const { data } = await api.post<AuthTokenResponse>(
      "/api/auth/refresh",
      undefined,
      skipAuthRefreshConfig,
    );

    return data;
  },

  async logout() {
    await api.post("/api/auth/logout", undefined, skipAuthRefreshConfig);
  },
};
