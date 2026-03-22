"use client";

import { useEffect } from "react";
import { useCartStore } from "@/stores/cart-store";
import { useVehicleStore } from "@/stores/vehicle-store";

export function StoreHydration() {
  useEffect(() => {
    const unsubCart = useCartStore.persist.onFinishHydration(() => {
      useCartStore.setState({ hasHydrated: true });
    });
    const unsubVehicle = useVehicleStore.persist.onFinishHydration(() => {
      useVehicleStore.setState({ hasHydrated: true });
    });

    useCartStore.persist.rehydrate();
    useVehicleStore.persist.rehydrate();

    return () => {
      unsubCart();
      unsubVehicle();
    };
  }, []);

  return null;
}
