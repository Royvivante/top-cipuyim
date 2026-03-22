import type { Metadata } from "next";
import { CheckoutClient } from "./checkout-client";

export const metadata: Metadata = {
  title: "השלמת הזמנה | TOP Cipuyim",
  description: "השלמת הזמנה ושליחה לוואטסאפ",
};

export default function CheckoutPage() {
  return <CheckoutClient />;
}
