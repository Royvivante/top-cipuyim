export const dynamic = "force-dynamic";

import { StoreHydration } from "@/components/layout/store-hydration";
import { Navbar } from "@/components/layout/navbar";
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

export default async function StoreLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const results = await Promise.allSettled([
    getCategories(),
    getSiteSettings(),
  ]);

  const categories = results[0].status === "fulfilled" ? results[0].value : [];
  const settings = results[1].status === "fulfilled"
    ? results[1].value
    : { nameHe: "TOP ציפויים", phoneRaw: "+972507255522" } as Awaited<ReturnType<typeof getSiteSettings>>;

  if (results[0].status === "rejected") console.error("Layout categories error:", results[0].reason);
  if (results[1].status === "rejected") console.error("Layout settings error:", results[1].reason);

  return (
    <AdminEditProvider>
      <AdminToolbar />
      <StoreHydration />
      <a href="#main-content" className="skip-to-content">
        דלג לתוכן הראשי
      </a>
      <Navbar categories={categories} siteNameHe={settings.nameHe} />
      <main id="main-content" className="pb-action-bar">{children}</main>
      <AdminEditWrapper editHref="/admin/settings" label="עריכת הגדרות">
        <Footer />
      </AdminEditWrapper>
      <CartDrawer />
      <SearchOverlay />
      <WhatsAppFab />
      <MobileActionBar phoneRaw={settings.phoneRaw} />
    </AdminEditProvider>
  );
}
