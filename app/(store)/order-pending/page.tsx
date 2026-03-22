import { Suspense } from "react";
import type { Metadata } from "next";
import { OrderPendingClient } from "./order-pending-client";

export const metadata: Metadata = {
  title: "התשלום בעיבוד | TOP Cipuyim",
  description: "התשלום שלך נמצא בתהליך עיבוד",
};

export default function OrderPendingPage() {
  return (
    <Suspense
      fallback={
        <div className="container-site py-16 text-center text-text-secondary">
          טוען...
        </div>
      }
    >
      <OrderPendingClient />
    </Suspense>
  );
}
