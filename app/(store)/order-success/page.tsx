import { Suspense } from "react";
import type { Metadata } from "next";
import { getBestSellers } from "@/lib/supabase/queries/products";
import { OrderSuccessClient } from "./order-success-client";

export const metadata: Metadata = {
  title: "ההזמנה נשלחה בהצלחה! | TOP Cipuyim",
  description: "ההזמנה שלך התקבלה בהצלחה",
};

export default async function OrderSuccessPage() {
  const bestSellers = await getBestSellers();
  const recommendations = bestSellers.slice(0, 4);

  return (
    <Suspense
      fallback={
        <div className="container-site py-16 text-center text-text-secondary">
          טוען...
        </div>
      }
    >
      <OrderSuccessClient recommendations={recommendations} />
    </Suspense>
  );
}
