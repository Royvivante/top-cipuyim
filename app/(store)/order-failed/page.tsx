import { Suspense } from "react";
import type { Metadata } from "next";
import { OrderFailedClient } from "./order-failed-client";

export const metadata: Metadata = {
  title: "שגיאה בתשלום | TOP Cipuyim",
  description: "אירעה שגיאה בתהליך התשלום",
};

export default function OrderFailedPage() {
  return (
    <Suspense
      fallback={
        <div className="container-site py-16 text-center text-text-secondary">
          טוען...
        </div>
      }
    >
      <OrderFailedClient />
    </Suspense>
  );
}
