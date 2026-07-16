import { NavLink } from "react-router-dom";
import { Hotel } from "lucide-react";
import { navItems } from "@/shared/layout/navItems";
import { cn } from "@/shared/lib/utils";

export function Sidebar() {
  return (
    <aside className="hidden min-h-screen w-64 shrink-0 border-r border-[#dbe3e6] bg-[#101820] text-white lg:block">
      <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
        <div className="flex size-9 items-center justify-center rounded-md bg-[#1f7a6d]">
          <Hotel size={20} aria-hidden="true" />
        </div>
        <div>
          <p className="text-sm font-semibold">Hotel Admin</p>
          <p className="text-xs text-white/55">Spring API Console</p>
        </div>
      </div>

      <nav className="space-y-1 px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              className={({ isActive }) =>
                cn(
                  "flex h-10 items-center gap-3 rounded-md px-3 text-sm transition-colors",
                  isActive
                    ? "bg-white text-[#101820]"
                    : "text-white/72 hover:bg-white/10 hover:text-white",
                )
              }
              key={item.path}
              to={item.path}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
