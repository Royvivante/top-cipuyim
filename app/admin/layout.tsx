import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "ניהול | TOP ציפויים",
    template: "%s | ניהול TOP ציפויים",
  },
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
