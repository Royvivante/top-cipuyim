import type { ThemeConfig } from "./types";
import { deriveSubtleColor, deriveMutedColor } from "./color-utils";

const BUTTON_RADIUS_MAP: Record<string, string> = {
  none: "0",
  sm: "0.25rem",
  md: "0.5rem",
  lg: "0.75rem",
  full: "9999px",
};

const CARD_RADIUS_MAP: Record<string, string> = {
  none: "0",
  sm: "0.375rem",
  md: "0.75rem",
  lg: "1rem",
};

const SECTION_SPACING_MAP: Record<string, string> = {
  compact: "3rem",
  normal: "6rem",
  spacious: "8rem",
};

const HERO_SIZE_MAP: Record<string, string> = {
  sm: "clamp(1.875rem, 4vw + 0.75rem, 3.5rem)",
  md: "clamp(2.25rem, 5vw + 1rem, 4.5rem)",
  lg: "clamp(2.75rem, 6vw + 1.25rem, 5.5rem)",
};

const FONT_MAP: Record<string, string> = {
  heebo: 'var(--font-heebo, "Heebo", sans-serif)',
  inter: 'var(--font-inter, "Inter", sans-serif)',
  rubik: '"Rubik", sans-serif',
  assistant: '"Assistant", sans-serif',
};

/** Build a map of CSS variable name → value from a ThemeConfig */
function buildCSSVarMap(theme: ThemeConfig): Record<string, string> {
  const vars: Record<string, string> = {};

  // Colors
  vars["--color-brand-orange"] = theme.colors.brandPrimary;
  vars["--color-brand-orange-hover"] = theme.colors.brandPrimaryHover;
  vars["--color-brand-orange-active"] = theme.colors.brandPrimaryActive;
  vars["--color-brand-orange-subtle"] = deriveSubtleColor(theme.colors.brandPrimary);
  vars["--color-brand-orange-muted"] = deriveMutedColor(theme.colors.brandPrimary);
  vars["--color-surface-dark"] = theme.colors.surfaceDark;
  vars["--color-surface-darker"] = theme.colors.surfaceDarker;
  vars["--color-surface-line"] = theme.colors.surfaceLine;
  vars["--color-surface-elevated"] = theme.colors.surfaceElevated;
  vars["--color-text-primary"] = theme.colors.textPrimary;
  vars["--color-text-secondary"] = theme.colors.textSecondary;
  vars["--color-status-success"] = theme.colors.statusSuccess;
  vars["--color-status-warning"] = theme.colors.statusWarning;
  vars["--color-status-error"] = theme.colors.statusError;

  // Typography
  vars["--font-heading"] = FONT_MAP[theme.typography.headingFont] ?? FONT_MAP.heebo;
  vars["--font-body"] = FONT_MAP[theme.typography.bodyFont] ?? FONT_MAP.heebo;
  vars["--text-hero-size"] = HERO_SIZE_MAP[theme.typography.heroSize] ?? HERO_SIZE_MAP.md;
  vars["--heading-weight"] = theme.typography.headingWeight;

  // Components
  vars["--radius-btn"] = BUTTON_RADIUS_MAP[theme.components.buttonRadius] ?? BUTTON_RADIUS_MAP.md;
  vars["--radius-card"] = CARD_RADIUS_MAP[theme.components.cardRadius] ?? CARD_RADIUS_MAP.md;

  // Layout
  vars["--product-grid-cols"] = String(theme.layout.productGridCols);
  vars["--container-max"] = theme.layout.containerMax;
  vars["--section-padding"] = SECTION_SPACING_MAP[theme.layout.sectionSpacing] ?? SECTION_SPACING_MAP.normal;

  return vars;
}

/** Apply theme to document.documentElement (client-side) */
export function applyTheme(theme: ThemeConfig): void {
  const vars = buildCSSVarMap(theme);
  const root = document.documentElement;
  for (const [key, value] of Object.entries(vars)) {
    root.style.setProperty(key, value);
  }
}

/** Remove all theme overrides from document.documentElement */
export function removeTheme(theme: ThemeConfig): void {
  const vars = buildCSSVarMap(theme);
  const root = document.documentElement;
  for (const key of Object.keys(vars)) {
    root.style.removeProperty(key);
  }
}

/** Generate inline CSS string for server-side rendering (FOUC prevention) */
export function generateThemeCSS(theme: ThemeConfig): string {
  const vars = buildCSSVarMap(theme);
  const declarations = Object.entries(vars)
    .map(([key, value]) => `${key}:${value}`)
    .join(";");
  return `:root{${declarations}}`;
}
