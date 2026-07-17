import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

type AuthRequestConfig = InternalAxiosRequestConfig & {
  _authRetry?: boolean;
  skipAuthRefresh?: boolean;
};

type AuthInterceptorOptions = {
  clearSession: () => void;
  getAccessToken: () => string | null;
  refreshSession: () => Promise<string | null>;
};

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

let refreshRequest: Promise<string | null> | null = null;

export function installAuthInterceptors({
  clearSession,
  getAccessToken,
  refreshSession,
}: AuthInterceptorOptions) {
  const requestInterceptorId = api.interceptors.request.use((config) => {
    const authConfig = config as AuthRequestConfig;
    const token = getAccessToken();

    if (token && !authConfig.skipAuthRefresh) {
      authConfig.headers.Authorization = `Bearer ${token}`;
    }

    return authConfig;
  });

  const responseInterceptorId = api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as AuthRequestConfig | undefined;

      if (
        error.response?.status !== 401 ||
        !originalRequest ||
        originalRequest._authRetry ||
        originalRequest.skipAuthRefresh
      ) {
        return Promise.reject(error);
      }

      originalRequest._authRetry = true;

      try {
        refreshRequest ??= refreshSession().finally(() => {
          refreshRequest = null;
        });

        const token = await refreshRequest;

        if (!token) {
          clearSession();
          return Promise.reject(error);
        }

        originalRequest.headers.Authorization = `Bearer ${token}`;
        return api(originalRequest);
      } catch (refreshError) {
        clearSession();
        return Promise.reject(refreshError);
      }
    },
  );

  return () => {
    api.interceptors.request.eject(requestInterceptorId);
    api.interceptors.response.eject(responseInterceptorId);
  };
}
