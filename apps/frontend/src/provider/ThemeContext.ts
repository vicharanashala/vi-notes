import type { ThemeContextValue } from "@/types/theme";
import { createContext } from "react";

export const ThemeContext = createContext<ThemeContextValue | null>(null);
