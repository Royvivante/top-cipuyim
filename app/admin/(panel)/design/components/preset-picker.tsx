"use client";

import { THEME_PRESETS } from "@/lib/theme/defaults";
import { cn } from "@/lib/utils";

interface PresetPickerProps {
  onSelect: (presetKey: string) => void;
  onClose: () => void;
}

export function PresetPicker({ onSelect, onClose }: PresetPickerProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative bg-[#1a1a1a] border border-white/10 rounded-xl p-6 w-full max-w-lg">
        <h3 className="text-lg font-bold text-white mb-1">בחר ערכת נושא</h3>
        <p className="text-xs text-white/40 mb-4">בחירת ערכה תחליף את כל הצבעים הנוכחיים</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {Object.entries(THEME_PRESETS).map(([key, preset]) => {
            const { brandPrimary, surfaceDark, surfaceDarker, textPrimary, surfaceElevated } = preset.theme.colors;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  onSelect(key);
                  onClose();
                }}
                className={cn(
                  "flex flex-col items-center gap-2 p-3 rounded-lg border border-white/10",
                  "hover:border-white/30 hover:bg-white/5 transition-all"
                )}
              >
                {/* Mini site mockup */}
                <div
                  className="w-full aspect-[4/3] rounded-md overflow-hidden border border-white/5"
                  style={{ backgroundColor: surfaceDarker }}
                >
                  {/* Top nav bar */}
                  <div
                    className="h-2.5 flex items-center gap-1 px-1.5"
                    style={{ backgroundColor: surfaceDark }}
                  >
                    <div className="w-4 h-1 rounded-full" style={{ backgroundColor: brandPrimary }} />
                    <div className="flex-1" />
                    <div className="w-2 h-1 rounded-full" style={{ backgroundColor: textPrimary, opacity: 0.3 }} />
                    <div className="w-2 h-1 rounded-full" style={{ backgroundColor: textPrimary, opacity: 0.3 }} />
                  </div>
                  {/* Hero area */}
                  <div className="px-1.5 pt-2 pb-1">
                    <div className="h-1.5 w-3/4 rounded-full mb-1" style={{ backgroundColor: textPrimary, opacity: 0.5 }} />
                    <div className="h-1 w-1/2 rounded-full mb-1.5" style={{ backgroundColor: textPrimary, opacity: 0.2 }} />
                    <div className="h-2 w-8 rounded-sm" style={{ backgroundColor: brandPrimary }} />
                  </div>
                  {/* Cards area */}
                  <div className="flex gap-1 px-1.5 pt-1.5">
                    <div className="flex-1 h-4 rounded-sm" style={{ backgroundColor: surfaceElevated }} />
                    <div className="flex-1 h-4 rounded-sm" style={{ backgroundColor: surfaceElevated }} />
                    <div className="flex-1 h-4 rounded-sm" style={{ backgroundColor: surfaceElevated }} />
                  </div>
                </div>
                <span className="text-sm text-white/70 font-medium">{preset.label}</span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full py-2 text-sm text-white/50 hover:text-white transition-colors"
        >
          ביטול
        </button>
      </div>
    </div>
  );
}
