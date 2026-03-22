import { Suspense } from "react";
import type { Metadata } from "next";
import { OrderSuccessClient } from "./order-success-client";

export const metadata: Metadata = {
  title: "ההזמנה נשלחה בהצלחה! | TOP Cipuyim",
  description: "ההזמנה שלך התקבלה בהצלחה",
};

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="container-site py-16 text-center text-text-secondary">
          טוען...
        </div>
      }
    >
      <OrderSuccessClient />
    </Suspense>
  );
}
