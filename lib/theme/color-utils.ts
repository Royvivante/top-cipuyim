/** Convert hex (#RRGGBB) to HSL object */
export function hexToHSL(hex: string): { h: number; s: number; l: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return { h: 0, s: 0, l: 0 };

  const r = parseInt(result[1], 16) / 255;
  const g = parseInt(result[2], 16) / 255;
  const b = parseInt(result[3], 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;

  if (max === min) return { h: 0, s: 0, l };

  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;

  switch (max) {
    case r:
      h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      break;
    case g:
      h = ((b - r) / d + 2) / 6;
      break;
    case b:
      h = ((r - g) / d + 4) / 6;
      break;
  }

  return { h: h * 360, s, l };
}

/** Convert HSL to hex string */
export function hslToHex(h: number, s: number, l: number): string {
  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  let r: number, g: number, b: number;

  if (s === 0) {
    r = g = b = l;
  } else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h / 360 + 1 / 3);
    g = hue2rgb(p, q, h / 360);
    b = hue2rgb(p, q, h / 360 - 1 / 3);
  }

  const toHex = (n: number) => {
    const hex = Math.round(n * 255).toString(16);
    return hex.length === 1 ? "0" + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/** Lighten a hex color by 10% */
export function deriveHoverColor(hex: string): string {
  const { h, s, l } = hexToHSL(hex);
  return hslToHex(h, s, Math.min(1, l + 0.1));
}

/** Darken a hex color by 10% */
export function deriveActiveColor(hex: string): string {
  const { h, s, l } = hexToHSL(hex);
  return hslToHex(h, s, Math.max(0, l - 0.1));
}

/** Hex + "1A" (10% opacity) for subtle backgrounds */
export function deriveSubtleColor(hex: string): string {
  return hex.replace(/^#/, "#").slice(0, 7) + "1A";
}

/** Hex + "33" (20% opacity) for muted backgrounds */
export function deriveMutedColor(hex: string): string {
  return hex.replace(/^#/, "#").slice(0, 7) + "33";
}

/** Calculate relative luminance (WCAG) */
function relativeLuminance(hex: string): number {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return 0;

  const [r, g, b] = [
    parseInt(result[1], 16) / 255,
    parseInt(result[2], 16) / 255,
    parseInt(result[3], 16) / 255,
  ].map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Get WCAG contrast ratio between two hex colors */
export function getContrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/** Check if two colors meet WCAG AA (4.5:1 for normal text) */
export function meetsWCAG_AA(fg: string, bg: string): boolean {
  return getContrastRatio(fg, bg) >= 4.5;
}

export interface ContrastError {
  textLabel: string;
  bgLabel: string;
  textColor: string;
  bgColor: string;
  ratio: number;
}

/**
 * Validate all critical text-vs-background combos in a theme.
 * Returns an array of errors (empty = valid).
 */
export function validateThemeContrast(colors: {
  textPrimary: string;
  textSecondary: string;
  surfaceDark: string;
  surfaceDarker: string;
  surfaceElevated: string;
  brandPrimary: string;
}): ContrastError[] {
  const pairs: {
    textLabel: string;
    bgLabel: string;
    fg: string;
    bg: string;
  }[] = [
    // Primary text must be readable on all surface backgrounds
    { textLabel: "טקסט ראשי", bgLabel: "רקע כהה", fg: colors.textPrimary, bg: colors.surfaceDark },
    { textLabel: "טקסט ראשי", bgLabel: "רקע כהה יותר", fg: colors.textPrimary, bg: colors.surfaceDarker },
    { textLabel: "טקסט ראשי", bgLabel: "משטח מורם", fg: colors.textPrimary, bg: colors.surfaceElevated },
    // Secondary text on surfaces
    { textLabel: "טקסט משני", bgLabel: "רקע כהה", fg: colors.textSecondary, bg: colors.surfaceDark },
    { textLabel: "טקסט משני", bgLabel: "רקע כהה יותר", fg: colors.textSecondary, bg: colors.surfaceDarker },
    // Brand color on surfaces (for links, buttons text, etc.)
    { textLabel: "צבע ראשי", bgLabel: "רקע כהה", fg: colors.brandPrimary, bg: colors.surfaceDark },
    { textLabel: "צבע ראשי", bgLabel: "רקע כהה יותר", fg: colors.brandPrimary, bg: colors.surfaceDarker },
  ];

  const errors: ContrastError[] = [];

  for (const pair of pairs) {
    const ratio = getContrastRatio(pair.fg, pair.bg);
    if (ratio < 3) {
      // Below 3:1 is critically bad — light-on-light or dark-on-dark
      errors.push({
        textLabel: pair.textLabel,
        bgLabel: pair.bgLabel,
        textColor: pair.fg,
        bgColor: pair.bg,
        ratio: Math.round(ratio * 10) / 10,
      });
    }
  }

  return errors;
}
