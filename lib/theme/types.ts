export interface ThemeColors {
  brandPrimary: string;
  brandPrimaryHover: string;
  brandPrimaryActive: string;
  surfaceDark: string;
  surfaceDarker: string;
  surfaceLine: string;
  surfaceElevated: string;
  textPrimary: string;
  textSecondary: string;
  statusSuccess: string;
  statusWarning: string;
  statusError: string;
}

export interface ThemeTypography {
  headingFont: "heebo" | "inter" | "rubik" | "assistant";
  bodyFont: "heebo" | "inter" | "rubik" | "assistant";
  heroSize: "sm" | "md" | "lg";
  headingWeight: "600" | "700" | "800" | "900";
}

export interface ThemeComponents {
  buttonRadius: "none" | "sm" | "md" | "lg" | "full";
  cardRadius: "none" | "sm" | "md" | "lg";
  cardStyle: "flat" | "glass" | "bordered" | "elevated";
}

export interface ThemeLayout {
  productGridCols: 2 | 3 | 4;
  containerMax: "72rem" | "80rem" | "90rem" | "96rem";
  sectionSpacing: "compact" | "normal" | "spacious";
}

export interface SectionVariants {
  hero: "default" | "centered" | "split";
  categories: "grid" | "carousel";
  featuredProducts: "grid" | "carousel";
  testimonials: "cards" | "carousel" | "large-quote";
  whyUs: "grid" | "list";
  bottomCta: "default" | "split";
}

export interface ThemeConfig {
  colors: ThemeColors;
  typography: ThemeTypography;
  components: ThemeComponents;
  layout: ThemeLayout;
  sectionVariants: SectionVariants;
}
