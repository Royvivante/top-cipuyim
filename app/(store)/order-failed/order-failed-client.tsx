"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { XCircle, ShoppingBag, RefreshCw, Loader2 } from "lucide-react";
import { retryPayment } from "@/lib/actions/orders";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { trackPaymentFailed } from "@/lib/analytics";
import { useEffect } from "react";

export function OrderFailedClient() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get("order") ?? "";
  const [retrying, setRetrying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (orderNumber) {
      trackPaymentFailed(orderNumber);
    }
  }, [orderNumber]);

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

  async function handleRetry() {
    setRetrying(true);
    setError(null);

    const result = await retryPayment(orderNumber);

    if (result.success) {
      window.location.href = result.redirectUrl;
    } else {
      setRetrying(false);
      setError(result.error);
    }
  }

  const contactUrl = buildWhatsAppUrl({ type: "general" });

  return (
    <div className="container-site py-12 md:py-20">
      <div className="max-w-lg mx-auto text-center">
        {/* Error icon */}
        <div className="w-20 h-20 bg-status-error/10 border-2 border-status-error/30 rounded-full flex items-center justify-center mx-auto mb-6">
          <XCircle className="w-10 h-10 text-status-error" />
        </div>

        {/* Title */}
        <h1 className="text-h2 text-brand-white mb-3">התשלום נכשל</h1>

        {/* Order number */}
        <div className="bg-surface-elevated/50 border border-surface-line rounded-xl p-5 mb-6 inline-block">
          <p className="text-sm text-text-secondary mb-1">מספר הזמנה</p>
          <p className="font-accent text-ltr text-2xl font-black text-brand-orange">
            {orderNumber}
          </p>
        </div>

        <p className="text-text-secondary mb-6 max-w-sm mx-auto">
          אירעה שגיאה בתהליך התשלום. ניתן לנסות שוב או ליצור קשר עם שירות הלקוחות.
        </p>

        {/* Error explanation card */}
        <div className="bg-surface-elevated/30 border border-surface-line rounded-lg p-4 mb-6 text-right max-w-sm mx-auto">
          <p className="text-sm font-medium text-brand-white mb-2">סיבות נפוצות לכשלון תשלום:</p>
          <ul className="text-sm text-text-secondary space-y-1.5 list-disc list-inside mr-1">
            <li>פרטי כרטיס אשראי שגויים</li>
            <li>חריגה ממסגרת האשראי</li>
            <li>כרטיס חסום או שפג תוקפו</li>
            <li>בעיית תקשורת זמנית</li>
          </ul>
        </div>

        {/* Error message */}
        {error && (
          <div className="bg-status-error/10 border border-status-error/20 rounded-lg p-3 mb-6 text-sm text-status-error">
            {error}
          </div>
        )}

        {/* CTA buttons */}
        <div className="space-y-3">
          {/* Retry */}
          <button
            onClick={handleRetry}
            disabled={retrying}
            className="w-full flex items-center justify-center gap-2 bg-brand-orange hover:bg-brand-orange-hover disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-4 rounded-lg shadow-lg transition-all duration-200"
          >
            {retrying ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                מעבד...
              </>
            ) : (
              <>
                <RefreshCw className="w-5 h-5" />
                נסה שוב
              </>
            )}
          </button>

          {/* Contact via WhatsApp */}
          <a
            href={contactUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 bg-whatsapp hover:bg-whatsapp-hover text-white font-bold py-3.5 rounded-lg shadow-[var(--shadow-btn-whatsapp)] transition-all duration-200"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            צרו קשר בוואטסאפ
          </a>

          {/* Back to catalog */}
          <Link
            href="/products"
            className="w-full flex items-center justify-center gap-2 border border-surface-line text-text-secondary hover:text-brand-white hover:border-brand-white/30 font-medium py-3.5 rounded-lg transition-all duration-200"
          >
            <ShoppingBag className="w-4 h-4" />
            חזרה לחנות
          </Link>
        </div>
      </div>
    </div>
  );
}
