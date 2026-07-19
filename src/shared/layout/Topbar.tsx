import { Link, NavLink, useNavigate } from "react-router-dom";
import { Hotel, LoaderCircle, LogOut } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { Button } from "@/shared/components/ui/button";
import { navItems } from "@/shared/layout/navItems";
import { cn } from "@/shared/lib/utils";
import { toast } from "sonner";

export function Topbar() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);

    try {
      await logout();
      toast.success("Signed out");
      navigate("/login", { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-20 border-b border-[#dbe3e6] bg-white">
      <div className="flex h-16 items-center justify-between gap-3 px-3 sm:px-4 lg:px-6">
        <Link className="flex min-w-0 items-center gap-3 lg:hidden" to="/dashboard">
          <span className="flex size-9 items-center justify-center rounded-md bg-[#1f7a6d] text-white">
            <Hotel size={20} aria-hidden="true" />
          </span>
          <span className="truncate text-sm font-semibold text-[#172026]">Hotel Admin</span>
        </Link>

        <div className="hidden min-w-0 lg:block">
          <p className="text-sm font-medium text-[#172026]">Administrative console</p>
          <p className="text-xs text-[#667782]">Connected to Spring Boot API</p>
        </div>

        <Button
          className="shrink-0 px-3"
          disabled={isLoggingOut}
          onClick={handleLogout}
          variant="ghost"
        >
          {isLoggingOut ? (
            <LoaderCircle className="animate-spin" size={17} aria-hidden="true" />
          ) : (
            <LogOut size={17} aria-hidden="true" />
          )}
          <span className="hidden sm:inline">Logout</span>
        </Button>
      </div>

      <nav className="flex gap-1 overflow-x-auto border-t border-[#edf1f2] px-3 py-2 lg:hidden">
        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              className={({ isActive }) =>
                cn(
                  "flex h-9 shrink-0 items-center gap-2 rounded-md px-3 text-sm",
                  isActive
                    ? "bg-[#172026] text-white"
                    : "text-[#52616b] hover:bg-[#edf2f2] hover:text-[#172026]",
                )
              }
              key={item.path}
              to={item.path}
            >
              <Icon size={16} aria-hidden="true" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
    </header>
  );
}
