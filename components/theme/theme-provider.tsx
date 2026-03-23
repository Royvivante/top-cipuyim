"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import type { ThemeConfig } from "@/lib/theme/types";
import { applyTheme, removeTheme } from "@/lib/theme/apply-theme";
import { DEFAULT_THEME } from "@/lib/theme/defaults";

interface ThemeContextValue {
  theme: ThemeConfig;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: DEFAULT_THEME,
});

export function useTheme() {
  return useContext(ThemeContext);
}

interface ThemeProviderProps {
  theme: ThemeConfig | null;
  children: ReactNode;
}

export function ThemeProvider({ theme, children }: ThemeProviderProps) {
  const resolvedTheme = theme ?? DEFAULT_THEME;

  useEffect(() => {
    // Only apply if it differs from the default (i.e. user has a custom theme)
    if (theme) {
      applyTheme(resolvedTheme);
    }
    return () => {
      if (theme) {
        removeTheme(resolvedTheme);
      }
    };
  }, [theme, resolvedTheme]);

  return (
    <ThemeContext.Provider value={{ theme: resolvedTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
