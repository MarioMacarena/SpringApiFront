import { Navigate, Outlet, useLocation } from "react-router-dom";
import { AuthRouteFallback } from "@/features/auth/components/AuthRouteFallback";
import { useAuth } from "@/features/auth/hooks/useAuth";

type LoginRouteState = {
  from?: {
    pathname?: string;
    search?: string;
  };
};

function getRedirectPath(state: unknown) {
  const routeState = state as LoginRouteState | null;
  const pathname = routeState?.from?.pathname ?? "/dashboard";
  const search = routeState?.from?.search ?? "";

  return `${pathname}${search}`;
}

export function GuestRoute() {
  const { isAuthenticated, isBootstrapping } = useAuth();
  const location = useLocation();

  if (isBootstrapping) {
    return <AuthRouteFallback />;
  }

  if (isAuthenticated) {
    return <Navigate to={getRedirectPath(location.state)} replace />;
  }

  return <Outlet />;
}
