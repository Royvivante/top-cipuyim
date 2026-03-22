"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw, Loader2 } from "lucide-react";
import { useCartStore } from "@/stores/cart-store";
import { getReorderItems } from "@/lib/actions/reorder";

interface ReorderButtonProps {
  orderNumber: string;
}

export function ReorderButton({ orderNumber }: ReorderButtonProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const addItem = useCartStore((s) => s.addItem);
  const router = useRouter();

  async function handleReorder() {
    setLoading(true);
    setMessage(null);

    const result = await getReorderItems(orderNumber);

    if (!result.success) {
      setMessage(result.error);
      setLoading(false);
      return;
    }

    if (result.items.length === 0) {
      setMessage("כל המוצרים מההזמנה אינם זמינים כרגע");
      setLoading(false);
      return;
    }

    for (const item of result.items) {
      addItem(
        {
          id: item.productId,
          name: item.name,
          slug: item.slug,
          price: item.price,
          salePrice: item.salePrice,
          images: [{ src: item.imageSrc, alt: item.imageAlt }],
          stock: item.stock,
          sku: item.sku,
        },
        item.quantity
      );
    }

    router.push("/checkout");
  }

  return (
    <div>
      <button
        onClick={handleReorder}
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 border border-brand-orange/30 bg-brand-orange/10 text-brand-orange hover:bg-brand-orange/20 font-semibold py-3.5 rounded-lg transition-all duration-200 disabled:opacity-50"
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <RefreshCw className="w-4 h-4" />
        )}
        {loading ? "טוען..." : "הזמן שוב"}
      </button>
      {message && (
        <p className="text-sm text-text-secondary mt-2 text-center">{message}</p>
      )}
    </div>
  );
}
