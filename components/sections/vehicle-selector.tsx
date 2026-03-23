"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Car, ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { useVehicleStore } from "@/stores/vehicle-store";
import type { VehicleData } from "@/types/vehicle";
import { trackSelectVehicle } from "@/lib/analytics";
import type { VehicleSelectorContent } from "@/lib/supabase/queries/homepage";

const DEFAULTS = {
  heading: "מצא מוצרים לרכב שלך",
  subheading: "בחר יצרן, דגם ושנה — ונמצא את המוצרים שמתאימים בדיוק",
  cta: "הצג מוצרים שמתאימים לרכב שלך",
  placeholders: {
    make: "יצרן",
    model: "דגם",
    year: "שנה",
  },
};

const EASE_SMOOTH: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface VehicleSelectorProps {
  vehicleData: VehicleData[];
  content?: VehicleSelectorContent | null;
}

export function VehicleSelector({ vehicleData, content }: VehicleSelectorProps) {
  const sc = { ...DEFAULTS, ...content, placeholders: { ...DEFAULTS.placeholders, ...content?.placeholders } };
  const router = useRouter();
  const selectedMake = useVehicleStore((s) => s.selectedMake);
  const selectedModel = useVehicleStore((s) => s.selectedModel);
  const selectedYear = useVehicleStore((s) => s.selectedYear);
  const setMake = useVehicleStore((s) => s.setMake);
  const setModel = useVehicleStore((s) => s.setModel);
  const setYear = useVehicleStore((s) => s.setYear);

  const vehicleMakes = useMemo(() => vehicleData.map((v) => v.make), [vehicleData]);

  const models = useMemo(() => {
    if (!selectedMake) return [];
    const entry = vehicleData.find((v) => v.make === selectedMake);
    return entry?.models ?? [];
  }, [vehicleData, selectedMake]);

  const years = useMemo(() => {
    if (!selectedMake || !selectedModel) return [];
    const entry = vehicleData.find((v) => v.make === selectedMake);
    const model = entry?.models.find((m) => m.name === selectedModel);
    return model?.years ?? [];
  }, [vehicleData, selectedMake, selectedModel]);

  const isComplete = selectedMake && selectedModel && selectedYear;

  function handleSearch() {
    if (!isComplete) return;
    trackSelectVehicle(selectedMake!, selectedModel!, selectedYear!);
    const params = new URLSearchParams({
      make: selectedMake!,
      model: selectedModel!,
      year: String(selectedYear!),
    });
    router.push(`/products?${params.toString()}&from=vehicle`);
  }

  return (
    <section
      className="relative section-spacing overflow-hidden"
      aria-labelledby="vehicle-selector-heading"
    >
      {/* Subtle background gradient */}
      <div className="absolute inset-0 gradient-section-fade" aria-hidden="true" />
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 70% 50%, rgba(216,91,46,0.08) 0%, transparent 60%)",
        }}
        aria-hidden="true"
      />

      <div className="relative container-site">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: EASE_SMOOTH }}
          className="max-w-3xl mx-auto"
        >
          {/* Header */}
          <div className="text-center mb-10 md:mb-12">
            <div className="mx-auto mb-5 w-16 h-16 rounded-2xl bg-brand-orange-subtle flex items-center justify-center">
              <Car className="w-8 h-8 text-brand-orange" strokeWidth={1.6} />
            </div>
            <h2 id="vehicle-selector-heading" className="text-h2 text-brand-white mb-3">
              {sc.heading}
            </h2>
            <p className="text-text-secondary text-lg">
              {sc.subheading}
            </p>
          </div>

          {/* Selector card */}
          <div className="glass-medium rounded-2xl p-6 md:p-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              {/* Make */}
              <SelectField
                label={sc.placeholders.make}
                value={selectedMake ?? ""}
                onChange={(val) => setMake(val)}
                options={vehicleMakes.map((m) => ({ value: m, label: m }))}
                disabled={false}
              />

              {/* Model */}
              <SelectField
                label={sc.placeholders.model}
                value={selectedModel ?? ""}
                onChange={(val) => setModel(val)}
                options={models.map((m) => ({ value: m.name, label: m.name }))}
                disabled={!selectedMake}
              />

              {/* Year */}
              <SelectField
                label={sc.placeholders.year}
                value={selectedYear != null ? String(selectedYear) : ""}
                onChange={(val) => setYear(Number(val))}
                options={[...years]
                  .sort((a, b) => b - a)
                  .map((y) => ({ value: String(y), label: String(y) }))}
                disabled={!selectedModel}
              />
            </div>

            {/* CTA */}
            <button
              type="button"
              onClick={handleSearch}
              disabled={!isComplete}
              className={cn(
                "w-full flex items-center justify-center gap-2 py-3.5 rounded-lg font-semibold text-base transition-all duration-200",
                isComplete
                  ? "bg-brand-orange hover:bg-brand-orange-hover active:bg-brand-orange-active text-white shadow-[var(--shadow-btn-primary)] hover:shadow-[var(--shadow-btn-primary-hover)] cursor-pointer"
                  : "bg-surface-line text-text-secondary cursor-not-allowed"
              )}
            >
              <Search className="w-5 h-5" />
              {sc.cta}
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ── Select field sub-component ──────────────────────────────── */

interface SelectFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  disabled: boolean;
}

function SelectField({ label, value, onChange, options, disabled }: SelectFieldProps) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        aria-label={label}
        className={cn(
          "w-full appearance-none rounded-lg py-3 px-4 pr-10 text-sm font-medium transition-colors duration-150",
          "bg-surface-dark border border-surface-line",
          "focus:outline-none focus:ring-2 focus:ring-brand-orange focus:border-brand-orange",
          disabled
            ? "opacity-40 cursor-not-allowed"
            : "text-brand-white cursor-pointer hover:border-brand-white/30"
        )}
      >
        <option value="" disabled>
          {label}
        </option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="absolute top-1/2 left-3 -translate-y-1/2 w-4 h-4 text-text-secondary pointer-events-none"
        aria-hidden="true"
      />
    </div>
  );
}
