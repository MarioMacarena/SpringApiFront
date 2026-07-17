import { createContext } from "react";
import type { AuthContextValue } from "@/features/auth/types/authTypes";

export const AuthContext = createContext<AuthContextValue | null>(null);
