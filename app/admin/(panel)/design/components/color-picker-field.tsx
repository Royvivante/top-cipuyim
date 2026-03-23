"use client";

import { meetsWCAG_AA } from "@/lib/theme/color-utils";
import { Check, X } from "lucide-react";

interface ColorPickerFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  contrastAgainst?: string;
}

export function ColorPickerField({
  label,
  value,
  onChange,
  contrastAgainst,
}: ColorPickerFieldProps) {
  const passesContrast = contrastAgainst
    ? meetsWCAG_AA(value, contrastAgainst)
    : null;

  return (
    <div className="flex items-center gap-3">
      <label className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-8 h-8 rounded-md border border-white/10 cursor-pointer bg-transparent [&::-webkit-color-swatch-wrapper]:p-0.5 [&::-webkit-color-swatch]:rounded-sm [&::-webkit-color-swatch]:border-0"
        />
        <span className="text-sm text-white/80 truncate">{label}</span>
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => {
          const v = e.target.value;
          if (/^#[0-9A-Fa-f]{0,6}$/.test(v)) onChange(v);
        }}
        className="w-[5.5rem] px-2 py-1 text-xs font-mono bg-white/5 border border-white/10 rounded text-white/70 text-ltr uppercase"
        maxLength={7}
      />
      {passesContrast !== null && (
        <span title={passesContrast ? "WCAG AA עובר" : "ניגודיות נמוכה"}>
          {passesContrast ? (
            <Check className="w-4 h-4 text-green-400" />
          ) : (
            <X className="w-4 h-4 text-red-400" />
          )}
        </span>
      )}
    </div>
  );
}
