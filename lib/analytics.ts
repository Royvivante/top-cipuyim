/**
 * Analytics event layer — GA4 + Meta Pixel placeholders.
 *
 * Usage:  import { trackEvent } from "@/lib/analytics";
 *         trackEvent("add_to_cart", { item_id: "abc", value: 299 });
 *
 * In production, replace the stubs below with real gtag / fbq calls
 * once the tracking scripts are loaded via <Script> in layout.tsx.
 */

/* ---------- Types ---------- */

interface EventParams {
  [key: string]: string | number | boolean | undefined;
}

/* ---------- GA4 ---------- */

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

function ga4(eventName: string, params?: EventParams) {
  if (typeof window !== "undefined" && window.gtag) {
    window.gtag("event", eventName, params);
  }
}

/* ---------- Meta Pixel ---------- */

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

function fbq(eventName: string, params?: EventParams) {
  if (typeof window !== "undefined" && window.fbq) {
    window.fbq("track", eventName, params);
  }
}

/* ---------- Unified dispatcher ---------- */

export function trackEvent(eventName: string, params?: EventParams) {
  ga4(eventName, params);
  fbq(eventName, params);
}

/* ---------- Pre-defined e-commerce events ---------- */

export function trackViewItem(item: {
  id: string;
  name: string;
  price: number;
  category?: string;
}) {
  trackEvent("view_item", {
    item_id: item.id,
    item_name: item.name,
    value: item.price,
    currency: "ILS",
    item_category: item.category,
  });
}

export function trackAddToCart(item: {
  id: string;
  name: string;
  price: number;
  quantity: number;
}) {
  trackEvent("add_to_cart", {
    item_id: item.id,
    item_name: item.name,
    value: item.price * item.quantity,
    currency: "ILS",
    quantity: item.quantity,
  });
}

export function trackBeginCheckout(total: number, itemCount: number) {
  trackEvent("begin_checkout", {
    value: total,
    currency: "ILS",
    items_count: itemCount,
  });
}

export function trackSearch(query: string, resultCount: number) {
  trackEvent("search", {
    search_term: query,
    results_count: resultCount,
  });
}

export function trackSelectVehicle(make: string, model: string, year: number) {
  trackEvent("select_vehicle", { make, model, year });
}

export function trackPaymentRedirected(orderNumber: string, amount: number) {
  trackEvent("payment_redirected", {
    order_number: orderNumber,
    value: amount,
    currency: "ILS",
  });
}

export function trackPurchase(orderNumber: string, total: number, itemCount: number) {
  trackEvent("purchase", {
    transaction_id: orderNumber,
    value: total,
    currency: "ILS",
    items_count: itemCount,
  });
}

export function trackPaymentFailed(orderNumber: string) {
  trackEvent("payment_failed", {
    order_number: orderNumber,
  });
}
