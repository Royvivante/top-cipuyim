import { siteConfig } from "./site-config";

export interface WhatsAppContext {
  type: "general" | "product" | "cart" | "gallery" | "gallery_quote" | "order";
  productName?: string;
  sku?: string;
  vehicleLabel?: string;
  cartSummary?: string;
  cartTotal?: number;
  galleryVehicle?: string;
  galleryServiceLabel?: string;
  orderNumber?: string;
  customerName?: string;
  customerNotes?: string;
  orderItems?: { name: string; quantity: number; lineTotal: number }[];
  orderTotal?: number;
}

export function buildWhatsAppUrl(context?: WhatsAppContext): string {
  const phone = siteConfig.whatsappNumber;
  let message: string = siteConfig.whatsappDefaultMessage;

  if (context) {
    switch (context.type) {
      case "product": {
        const parts = [`היי, אני מתעניין במוצר ${context.productName ?? ""}`];
        if (context.sku) parts.push(`(מק״ט: ${context.sku})`);
        if (context.vehicleLabel) parts.push(`לרכב ${context.vehicleLabel}`);
        message = parts.join(" ");
        break;
      }
      case "cart":
        message = `היי, אשמח להזמין:\n${context.cartSummary ?? ""}`;
        if (context.cartTotal != null) message += `\nסה״כ: ₪${context.cartTotal}`;
        break;
      case "gallery": {
        const parts2 = ["היי, ראיתי את העבודה"];
        if (context.galleryVehicle) parts2.push(`על ${context.galleryVehicle}`);
        if (context.galleryServiceLabel) parts2.push(`(${context.galleryServiceLabel})`);
        parts2.push("ואשמח לשמוע פרטים");
        message = parts2.join(" ");
        break;
      }
      case "gallery_quote": {
        const parts3 = ["היי, אשמח לקבל הצעת מחיר"];
        if (context.galleryServiceLabel) parts3.push(`ל${context.galleryServiceLabel}`);
        if (context.galleryVehicle) parts3.push(`לרכב ${context.galleryVehicle}`);
        message = parts3.join(" ");
        break;
      }
      case "order": {
        const items = (context.orderItems ?? [])
          .map((i) => `• ${i.name} x${i.quantity} — ₪${i.lineTotal.toLocaleString()}`)
          .join("\n");

        message = [
          `🛒 הזמנה חדשה #${context.orderNumber ?? ""}`,
          "",
          `👤 שם: ${context.customerName ?? ""}`,
          "",
          "📦 פריטים:",
          items,
          "",
          `💰 סה״כ: ₪${(context.orderTotal ?? 0).toLocaleString()}`,
          ...(context.customerNotes ? ["", `📝 הערות: ${context.customerNotes}`] : []),
        ].join("\n");
        break;
      }
    }
  }

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
