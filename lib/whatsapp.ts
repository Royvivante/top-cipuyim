import { siteConfig } from "./site-config";

export interface WhatsAppContext {
  type: "general" | "product" | "cart" | "gallery" | "order";
  productName?: string;
  sku?: string;
  vehicleLabel?: string;
  cartSummary?: string;
  cartTotal?: number;
  galleryVehicle?: string;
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
      case "gallery":
        message = `היי, ראיתי את העבודה על ${context.galleryVehicle ?? ""} ואשמח לשמוע פרטים`;
        break;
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
