import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "@/types/cart";

/** Cart item with lightweight product snapshot — avoids repeated lookups */
export interface CartItemSnapshot extends CartItem {
  name: string;
  slug: string;
  price: number;
  salePrice: number | undefined;
  imageSrc: string;
  imageAlt: string;
  stock: number;
  sku: string;
}

export interface AddToCartProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  salePrice?: number;
  images: { src: string; alt: string }[];
  stock: number;
  sku: string;
}

interface CartState {
  hasHydrated: boolean;
  items: CartItemSnapshot[];
  couponCode: string | null;
  discountAmount: number;
  addItem: (product: AddToCartProduct, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  applyCoupon: (code: string, discountAmount: number) => void;
  removeCoupon: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
  getDiscountedTotal: () => number;
  getItemTotal: (productId: string) => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      hasHydrated: false,
      items: [],
      couponCode: null,
      discountAmount: 0,

      addItem: (product, quantity = 1) => {
        if (quantity <= 0) return;
        if (product.stock <= 0) return;

        set((state) => {
          const existing = state.items.find(
            (item) => item.productId === product.id
          );
          if (existing) {
            const newQty = Math.min(
              existing.quantity + quantity,
              product.stock
            );
            return {
              items: state.items.map((item) =>
                item.productId === product.id
                  ? { ...item, quantity: newQty }
                  : item
              ),
            };
          }
          const cappedQty = Math.min(quantity, product.stock);
          return {
            items: [
              ...state.items,
              {
                productId: product.id,
                quantity: cappedQty,
                name: product.name,
                slug: product.slug,
                price: product.price,
                salePrice: product.salePrice,
                imageSrc: product.images[0]?.src ?? "/images/products/placeholder.jpg",
                imageAlt: product.images[0]?.alt ?? product.name,
                stock: product.stock,
                sku: product.sku,
              },
            ],
          };
        });
      },

      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((item) => item.productId !== productId),
        }));
      },

      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }
        set((state) => ({
          items: state.items.map((item) => {
            if (item.productId !== productId) return item;
            const cappedQty = Math.min(quantity, item.stock);
            return { ...item, quantity: cappedQty };
          }),
        }));
      },

      clearCart: () => set({ items: [], couponCode: null, discountAmount: 0 }),

      applyCoupon: (code, discountAmount) =>
        set({ couponCode: code, discountAmount }),

      removeCoupon: () => set({ couponCode: null, discountAmount: 0 }),

      getTotalItems: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },

      getTotalPrice: () => {
        return get().items.reduce((sum, item) => {
          const unitPrice = item.salePrice ?? item.price;
          return sum + unitPrice * item.quantity;
        }, 0);
      },

      getDiscountedTotal: () => {
        const total = get().getTotalPrice();
        return Math.max(0, total - get().discountAmount);
      },

      getItemTotal: (productId) => {
        const item = get().items.find((i) => i.productId === productId);
        if (!item) return 0;
        return (item.salePrice ?? item.price) * item.quantity;
      },
    }),
    {
      name: "top-cipuyim-cart",
      skipHydration: true,
      partialize: (state) => ({
        items: state.items,
        couponCode: state.couponCode,
        discountAmount: state.discountAmount,
      }),
    }
  )
);
