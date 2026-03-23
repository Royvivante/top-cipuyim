export const dynamic = "force-dynamic";

import { StoreHydration } from "@/components/layout/store-hydration";
import { Navbar } from "@/components/layout/navbar";
import { StoreMain } from "@/components/layout/store-main";
import { Footer } from "@/components/layout/footer";
import { WhatsAppFab } from "@/components/layout/whatsapp-fab";
import { MobileActionBar } from "@/components/layout/mobile-action-bar";
import { CartDrawer } from "@/components/layout/cart-drawer";
import { SearchOverlay } from "@/components/layout/search-overlay";
import { AdminEditProvider } from "@/components/admin/admin-edit-context";
import { AdminEditWrapper } from "@/components/admin/admin-edit-wrapper";
import { AdminToolbar } from "@/components/admin/admin-toolbar";
import { getCategories } from "@/lib/supabase/queries/categories";
import { getSiteSettings } from "@/lib/supabase/queries/settings";
import { getNavLinks } from "@/lib/supabase/queries/navigation";

export default async function StoreLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const results = await Promise.allSettled([
    getCategories(),
    getSiteSettings(),
    getNavLinks(),
  ]);

  const categories = results[0].status === "fulfilled" ? results[0].value : [];
  const settings = results[1].status === "fulfilled"
    ? results[1].value
    : { nameHe: "TOP ציפויים", phoneRaw: "+972507255522" } as Awaited<ReturnType<typeof getSiteSettings>>;
  const allNavLinks = results[2].status === "fulfilled" ? results[2].value : [];

  if (results[0].status === "rejected") console.error("Layout categories error:", results[0].reason);
  if (results[1].status === "rejected") console.error("Layout settings error:", results[1].reason);
  if (results[2].status === "rejected") console.error("Layout nav links error:", results[2].reason);

  const headerLinks = allNavLinks.filter((l) => l.groupKey === "header");
  const infoLinks = allNavLinks.filter((l) => l.groupKey === "info");
  const legalLinks = allNavLinks.filter((l) => l.groupKey === "legal");

  return (
    <AdminEditProvider>
      <AdminToolbar />
      <StoreHydration />
      <a href="#main-content" className="skip-to-content">
        דלג לתוכן הראשי
      </a>
      <Navbar categories={categories} siteNameHe={settings.nameHe} headerLinks={headerLinks} />
      <StoreMain>{children}</StoreMain>
      <AdminEditWrapper editHref="/admin/settings" label="עריכת הגדרות">
        <Footer infoLinks={infoLinks} legalLinks={legalLinks} />
      </AdminEditWrapper>
      <CartDrawer />
      <SearchOverlay />
      <WhatsAppFab />
      <MobileActionBar phoneRaw={settings.phoneRaw} />
    </AdminEditProvider>
  );
}
