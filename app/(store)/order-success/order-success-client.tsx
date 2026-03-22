"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle, ShoppingBag, Phone, Loader2, Clock, Package, Truck, Home } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { getOrderPaymentStatus } from "@/lib/actions/orders";
import { trackPurchase } from "@/lib/analytics";
import { ReorderButton } from "@/components/ui/reorder-button";
import { ProductCard } from "@/components/ui/product-card";
import type { Product } from "@/types/product";

interface OrderInfo {
  paymentStatus: string;
  orderStatus: string;
  total?: number;
  itemCount?: number;
  customerName?: string;
  whatsAppUrl?: string;
  orderItems?: { name: string; quantity: number; price: number; lineTotal: number }[];
  statusLogs?: { status: string; note: string | null; createdAt: string | null }[];
}

export function OrderSuccessClient({
  recommendations = [],
}: {
  recommendations?: Product[];
}) {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get("order") ?? "";
  const [orderInfo, setOrderInfo] = useState<OrderInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [tracked, setTracked] = useState(false);

  const fetchStatus = useCallback(async () => {
    if (!orderNumber) return;
    const info = await getOrderPaymentStatus(orderNumber);
    setOrderInfo(info);
    setLoading(false);
    return info;
  }, [orderNumber]);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  // Poll if payment is still pending
  useEffect(() => {
    if (!orderInfo || orderInfo.paymentStatus !== "pending") return;

    const interval = setInterval(async () => {
      const info = await fetchStatus();
      if (info && info.paymentStatus !== "pending") {
        clearInterval(interval);
      }
    }, 5000);

    // Stop polling after 60s
    const timeout = setTimeout(() => clearInterval(interval), 60000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [orderInfo?.paymentStatus, fetchStatus]);

  // Track purchase once when paid
  useEffect(() => {
    if (orderInfo?.paymentStatus === "paid" && !tracked) {
      trackPurchase(orderNumber, orderInfo.total ?? 0, orderInfo.itemCount ?? 0);
      setTracked(true);
    }
  }, [orderInfo?.paymentStatus, tracked, orderNumber, orderInfo?.total, orderInfo?.itemCount]);

  if (!orderNumber) {
    return (
      <div className="container-site py-16 text-center">
        <ShoppingBag className="w-16 h-16 text-surface-line mx-auto mb-4" />
        <h1 className="text-h2 text-brand-white mb-4">לא נמצאה הזמנה</h1>
        <Link
          href="/products"
          className="inline-flex text-brand-orange hover:text-brand-orange-hover font-semibold transition-colors"
        >
          לקטלוג המוצרים
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container-site py-16 text-center">
        <Loader2 className="w-10 h-10 text-brand-orange mx-auto mb-4 animate-spin" />
        <p className="text-text-secondary">בודק סטטוס תשלום...</p>
      </div>
    );
  }

  // Payment still pending — show processing message
  if (orderInfo?.paymentStatus === "pending") {
    return (
      <div className="container-site py-12 md:py-20">
        <div className="max-w-lg mx-auto text-center">
          <div className="w-20 h-20 bg-yellow-500/10 border-2 border-yellow-500/30 rounded-full flex items-center justify-center mx-auto mb-6">
            <Clock className="w-10 h-10 text-yellow-400" />
          </div>
          <h1 className="text-h2 text-brand-white mb-3">התשלום בעיבוד...</h1>
          <div className="bg-surface-elevated/50 border border-surface-line rounded-xl p-5 mb-6 inline-block">
            <p className="text-sm text-text-secondary mb-1">מספר הזמנה</p>
            <p className="font-accent text-ltr text-2xl font-black text-brand-orange">
              {orderNumber}
            </p>
          </div>
          <p className="text-text-secondary mb-4">
            התשלום עדיין בעיבוד. הדף יתעדכן אוטומטית.
          </p>
          <Loader2 className="w-6 h-6 text-brand-orange mx-auto animate-spin" />
        </div>
      </div>
    );
  }

  // Payment confirmed
  return (
    <div className="container-site py-12 md:py-20">
      <div className="max-w-lg mx-auto text-center">
        {/* Success icon */}
        <div className="w-20 h-20 bg-status-success/10 border-2 border-status-success/30 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10 text-status-success" />
        </div>

        {/* Title */}
        <h1 className="text-h2 text-brand-white mb-3">התשלום התקבל בהצלחה!</h1>

        {/* Order number */}
        <div className="bg-surface-elevated/50 border border-surface-line rounded-xl p-5 mb-6 inline-block">
          <p className="text-sm text-text-secondary mb-1">מספר הזמנה</p>
          <p className="font-accent text-ltr text-2xl font-black text-brand-orange">
            {orderNumber}
          </p>
        </div>

        {/* Info */}
        <p className="text-text-secondary mb-2 max-w-sm mx-auto">
          ההזמנה שלך אושרה ונשמרה במערכת.
        </p>
        <p className="text-text-secondary mb-8 max-w-sm mx-auto">
          לחצו על הכפתור למטה כדי לשלוח את פרטי ההזמנה בוואטסאפ.
        </p>

        {/* Order summary */}
        {orderInfo && (
          <div className="bg-surface-elevated/30 border border-surface-line rounded-lg p-4 mb-6 text-sm text-text-secondary space-y-1">
            {orderInfo.customerName && (
              <p>שם: <span className="text-brand-white">{orderInfo.customerName}</span></p>
            )}
            {orderInfo.itemCount != null && (
              <p>פריטים: <span className="text-brand-white font-accent text-ltr">{orderInfo.itemCount}</span></p>
            )}
            {orderInfo.total != null && (
              <p>סה״כ: <span className="text-brand-white font-bold tabular-nums-ltr">₪{orderInfo.total.toLocaleString()}</span></p>
            )}
          </div>
        )}

        {/* Order items list */}
        {orderInfo?.orderItems && orderInfo.orderItems.length > 0 && (
          <div className="bg-surface-elevated/30 border border-surface-line rounded-lg overflow-hidden mb-6 text-sm">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-line bg-surface-elevated/30">
                  <th className="text-right py-2.5 px-3 text-text-secondary font-medium">מוצר</th>
                  <th className="text-center py-2.5 px-3 text-text-secondary font-medium">כמות</th>
                  <th className="text-left py-2.5 px-3 text-text-secondary font-medium">מחיר</th>
                  <th className="text-left py-2.5 px-3 text-text-secondary font-medium">סה״כ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-line/50">
                {orderInfo.orderItems.map((item, i) => (
                  <tr key={i}>
                    <td className="py-2.5 px-3 text-brand-white">{item.name}</td>
                    <td className="py-2.5 px-3 text-text-secondary text-center font-accent text-ltr">{item.quantity}</td>
                    <td className="py-2.5 px-3 text-text-secondary text-left tabular-nums-ltr">₪{item.price.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-brand-white font-bold text-left tabular-nums-ltr">₪{item.lineTotal.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Order tracking stepper */}
        {orderInfo && (
          <OrderStatusStepper currentStatus={orderInfo.orderStatus} />
        )}

        {/* CTA buttons */}
        <div className="space-y-3">
          {orderInfo?.whatsAppUrl ? (
            <a
              href={orderInfo.whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 bg-whatsapp hover:bg-whatsapp-hover text-white font-bold py-4 rounded-lg shadow-[var(--shadow-btn-whatsapp)] transition-all duration-200"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              שלח פרטים בוואטסאפ
            </a>
          ) : (
            <a
              href={`tel:${siteConfig.phoneRaw}`}
              className="w-full flex items-center justify-center gap-2 bg-whatsapp hover:bg-whatsapp-hover text-white font-bold py-4 rounded-lg shadow-[var(--shadow-btn-whatsapp)] transition-all duration-200"
            >
              <Phone className="w-5 h-5" />
              צרו קשר
            </a>
          )}

          {/* Back to catalog */}
          <Link
            href="/products"
            className="w-full flex items-center justify-center gap-2 border border-surface-line text-text-secondary hover:text-brand-white hover:border-brand-white/30 font-medium py-3.5 rounded-lg transition-all duration-200"
          >
            <ShoppingBag className="w-4 h-4" />
            המשך קניות
          </Link>

          {/* Reorder */}
          {orderInfo?.paymentStatus === "paid" && (
            <ReorderButton orderNumber={orderNumber} />
          )}
        </div>

        {/* Product Recommendations */}
        {recommendations.length > 0 && (
          <div className="mt-12 w-full max-w-4xl mx-auto">
            <h2 className="text-lg font-bold text-brand-white mb-4 text-center">
              מוצרים מומלצים
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {recommendations.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Order Status Stepper ──

const STEPPER_STEPS = [
  { key: "confirmed", label: "אושר", icon: CheckCircle },
  { key: "processing", label: "בטיפול", icon: Package },
  { key: "shipped", label: "נשלח", icon: Truck },
  { key: "delivered", label: "נמסר", icon: Home },
] as const;

function OrderStatusStepper({ currentStatus }: { currentStatus: string }) {
  const currentIndex = STEPPER_STEPS.findIndex((s) => s.key === currentStatus);
  // If status not in stepper (e.g. "new"), highlight nothing; if "cancelled" highlight nothing
  const activeIndex = currentIndex >= 0 ? currentIndex : -1;

  return (
    <div className="bg-surface-elevated/30 border border-surface-line rounded-lg p-5 mb-6">
      <p className="text-sm text-text-secondary mb-4 text-center">מעקב הזמנה</p>
      <div className="flex items-center justify-between">
        {STEPPER_STEPS.map((step, i) => {
          const Icon = step.icon;
          const isActive = i <= activeIndex;
          const isCurrent = i === activeIndex;
          return (
            <div key={step.key} className="flex flex-col items-center flex-1 relative">
              {/* Connector line */}
              {i > 0 && (
                <div
                  className={`absolute top-4 -right-1/2 w-full h-0.5 -z-10 ${
                    i <= activeIndex ? "bg-status-success" : "bg-surface-line"
                  }`}
                />
              )}
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                  isCurrent
                    ? "bg-status-success text-white"
                    : isActive
                    ? "bg-status-success/20 text-status-success"
                    : "bg-surface-line/30 text-text-secondary/40"
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span
                className={`text-xs mt-2 ${
                  isActive ? "text-brand-white font-medium" : "text-text-secondary/50"
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
