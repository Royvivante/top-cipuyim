import type { Metadata, Viewport } from "next";
import { Heebo, Inter } from "next/font/google";
import { TrackingScripts } from "@/components/tracking-scripts";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { getThemeConfig } from "@/lib/actions/theme";
import { generateThemeCSS } from "@/lib/theme/apply-theme";
import "./globals.css";

const heebo = Heebo({
  subsets: ["hebrew", "latin"],
  variable: "--font-heebo",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.top-cipuyim.co.il"),
  title: {
    default: "TOP ציפויים | חלונות כהים, PPF ואביזרים לרכב — פתח תקווה",
    template: "%s | TOP ציפויים",
  },
  description:
    "TOP ציפויים — חלונות כהים, ציפויי PPF, ציפויי קרמיקה ואביזרים לרכב. מומחים בהתקנה מקצועית עם אחריות מלאה. משלוח לכל הארץ.",
  keywords: [
    "חלונות כהים",
    "ציפויי PPF",
    "ציפויי קרמיקה",
    "אביזרים לרכב",
    "TOP ציפויים",
    "ציפוי לרכב",
    "חלונות כהים לרכב",
    "PPF לרכב",
    "ריפוד רכב",
  ],
  openGraph: {
    type: "website",
    locale: "he_IL",
    siteName: "TOP ציפויים",
    title: "TOP ציפויים | חלונות כהים, PPF ואביזרים לרכב",
    description:
      "TOP ציפויים — חלונות כהים, ציפויי PPF, ציפויי קרמיקה ואביזרים לרכב. מומחים בהתקנה מקצועית עם אחריות מלאה.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  alternates: {
    canonical: "https://www.top-cipuyim.co.il",
  },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const theme = await getThemeConfig();
  const themeCSS = theme ? generateThemeCSS(theme) : null;

  return (
    <html lang="he" dir="rtl" className={`${heebo.variable} ${inter.variable}`}>
      <head>
        {themeCSS && (
          <style dangerouslySetInnerHTML={{ __html: themeCSS }} />
        )}
      </head>
      <body className="bg-brand-black text-text-primary font-body antialiased">
        <TrackingScripts />
        <ThemeProvider theme={theme}>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
