import type { ThemeConfig } from "./types";

export const DEFAULT_THEME: ThemeConfig = {
  colors: {
    brandPrimary: "#D85B2E",
    brandPrimaryHover: "#E8693A",
    brandPrimaryActive: "#C04E25",
    surfaceDark: "#121212",
    surfaceDarker: "#0A0A0A",
    surfaceLine: "#242424",
    surfaceElevated: "#1A1A1A",
    textPrimary: "#F5F5F5",
    textSecondary: "#A0A0A0",
    statusSuccess: "#22C55E",
    statusWarning: "#F59E0B",
    statusError: "#EF4444",
  },
  typography: {
    headingFont: "heebo",
    bodyFont: "heebo",
    heroSize: "md",
    headingWeight: "700",
  },
  components: {
    buttonRadius: "md",
    cardRadius: "md",
    cardStyle: "bordered",
  },
  layout: {
    productGridCols: 3,
    containerMax: "80rem",
    sectionSpacing: "normal",
  },
  sectionVariants: {
    hero: "default",
    categories: "grid",
    featuredProducts: "grid",
    testimonials: "cards",
    whyUs: "grid",
    bottomCta: "default",
  },
};

export const THEME_PRESETS: Record<string, { label: string; theme: ThemeConfig }> = {
  classic: {
    label: "קלאסי",
    theme: DEFAULT_THEME,
  },
  midnight: {
    label: "חצות",
    theme: {
      ...DEFAULT_THEME,
      colors: {
        ...DEFAULT_THEME.colors,
        brandPrimary: "#3B82F6",
        brandPrimaryHover: "#60A5FA",
        brandPrimaryActive: "#2563EB",
      },
    },
  },
  emerald: {
    label: "אמרלד",
    theme: {
      ...DEFAULT_THEME,
      colors: {
        ...DEFAULT_THEME.colors,
        brandPrimary: "#10B981",
        brandPrimaryHover: "#34D399",
        brandPrimaryActive: "#059669",
      },
    },
  },
  crimson: {
    label: "ארגמן",
    theme: {
      ...DEFAULT_THEME,
      colors: {
        ...DEFAULT_THEME.colors,
        brandPrimary: "#DC2626",
        brandPrimaryHover: "#EF4444",
        brandPrimaryActive: "#B91C1C",
      },
    },
  },
  gold: {
    label: "זהב",
    theme: {
      ...DEFAULT_THEME,
      colors: {
        ...DEFAULT_THEME.colors,
        brandPrimary: "#D97706",
        brandPrimaryHover: "#F59E0B",
        brandPrimaryActive: "#B45309",
      },
    },
  },
};
