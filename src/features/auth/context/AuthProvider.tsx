import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { authApi } from "@/features/auth/api/authApi";
import { AuthContext } from "@/features/auth/context/authContext";
import type { LoginCredentials } from "@/features/auth/types/authTypes";
import { installAuthInterceptors } from "@/shared/api/axios";
import { queryClient } from "@/shared/api/queryClient";
import { authStorage } from "@/shared/lib/authStorage";

type AuthProviderProps = {
  children: ReactNode;
};

let bootstrapRefreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken() {
  const response = await authApi.refresh();
  return response.accessToken;
}

function getBootstrapRefreshPromise() {
  bootstrapRefreshPromise ??= refreshAccessToken()
    .catch(() => null)
    .finally(() => {
      bootstrapRefreshPromise = null;
    });

  return bootstrapRefreshPromise;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [accessToken, setAccessTokenState] = useState<string | null>(() =>
    authStorage.getAccessToken(),
  );
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const accessTokenRef = useRef(accessToken);
  const sessionExpiredToastShownRef = useRef(false);

  const setAccessToken = useCallback((token: string | null) => {
    accessTokenRef.current = token;

    if (token) {
      sessionExpiredToastShownRef.current = false;
    }

    authStorage.setAccessToken(token);
    setAccessTokenState(token);
  }, []);

  const clearSession = useCallback(() => {
    setAccessToken(null);
    queryClient.clear();
  }, [setAccessToken]);

  const refreshSession = useCallback(async () => {
    try {
      const response = await authApi.refresh();
      setAccessToken(response.accessToken);
      return response.accessToken;
    } catch {
      if (accessTokenRef.current && !sessionExpiredToastShownRef.current) {
        sessionExpiredToastShownRef.current = true;
        toast.error("Session expired. Please sign in again.");
      }

      clearSession();
      return null;
    }
  }, [clearSession, setAccessToken]);

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      const response = await authApi.login(credentials);
      setAccessToken(response.accessToken);
    },
    [setAccessToken],
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
    } finally {
      clearSession();
    }
  }, [clearSession]);

  useEffect(() => {
    return installAuthInterceptors({
      clearSession,
      getAccessToken: () => accessTokenRef.current,
      refreshSession,
    });
  }, [clearSession, refreshSession]);

  useEffect(() => {
    let ignore = false;

    async function bootstrapSession() {
      const token = await getBootstrapRefreshPromise();

      if (!ignore) {
        setAccessToken(token);
        setIsBootstrapping(false);
      }
    }

    void bootstrapSession();

    return () => {
      ignore = true;
    };
  }, [setAccessToken]);

  const value = useMemo(
    () => ({
      accessToken,
      isAuthenticated: Boolean(accessToken),
      isBootstrapping,
      login,
      logout,
      refreshSession,
    }),
    [accessToken, isBootstrapping, login, logout, refreshSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
