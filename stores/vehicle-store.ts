import { create } from "zustand";
import { persist } from "zustand/middleware";

interface VehicleState {
  hasHydrated: boolean;
  selectedMake: string | null;
  selectedModel: string | null;
  selectedYear: number | null;
  setVehicle: (make: string, model: string, year: number) => void;
  setMake: (make: string) => void;
  setModel: (model: string) => void;
  setYear: (year: number) => void;
  clearVehicle: () => void;
  isComplete: () => boolean;
  displayLabel: () => string;
  vehicleSlug: () => string | null;
}

export const useVehicleStore = create<VehicleState>()(
  persist(
    (set, get) => ({
      hasHydrated: false,
      selectedMake: null,
      selectedModel: null,
      selectedYear: null,

      setVehicle: (make, model, year) =>
        set({ selectedMake: make, selectedModel: model, selectedYear: year }),

      /** Resets model + year when make changes (cascading) */
      setMake: (make) =>
        set({ selectedMake: make, selectedModel: null, selectedYear: null }),

      /** Resets year when model changes (cascading) */
      setModel: (model) => set({ selectedModel: model, selectedYear: null }),

      setYear: (year) => set({ selectedYear: year }),

      clearVehicle: () =>
        set({ selectedMake: null, selectedModel: null, selectedYear: null }),

      isComplete: () => {
        const { selectedMake, selectedModel, selectedYear } = get();
        return (
          selectedMake !== null &&
          selectedModel !== null &&
          selectedYear !== null
        );
      },

      displayLabel: () => {
        const { selectedMake, selectedModel, selectedYear } = get();
        if (!selectedMake) return "";
        const parts = [selectedMake, selectedModel, selectedYear].filter(
          Boolean
        );
        return parts.join(" ");
      },

      /** URL-safe slug, e.g. "toyota-hilux-2024" */
      vehicleSlug: () => {
        const { selectedMake, selectedModel, selectedYear } = get();
        if (!selectedMake || !selectedModel || !selectedYear) return null;
        return `${selectedMake}-${selectedModel}-${selectedYear}`
          .toLowerCase()
          .replace(/\s+/g, "-")
          .replace(/[^a-z0-9-]/g, "");
      },
    }),
    {
      name: "top-cipuyim-vehicle",
      skipHydration: true,
      partialize: (state) => ({
        selectedMake: state.selectedMake,
        selectedModel: state.selectedModel,
        selectedYear: state.selectedYear,
      }),
    }
  )
);
