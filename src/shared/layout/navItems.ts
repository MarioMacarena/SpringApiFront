import {
  BedDouble,
  Building2,
  CalendarCheck,
  Gauge,
  MessageSquareText,
  Tags,
  Users,
} from "lucide-react";

export const navItems = [
  { label: "Dashboard", path: "/dashboard", icon: Gauge },
  { label: "Hotels", path: "/hotels", icon: Building2 },
  { label: "Categories", path: "/categories", icon: Tags },
  { label: "Rooms", path: "/rooms", icon: BedDouble },
  { label: "Bookings", path: "/bookings", icon: CalendarCheck },
  { label: "Reviews", path: "/reviews", icon: MessageSquareText },
  { label: "Users", path: "/users", icon: Users },
];
