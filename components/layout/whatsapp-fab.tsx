"use client";

import { useState, useEffect } from "react";
import { MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function WhatsAppFab() {
  const [visible, setVisible] = useState(false);

  // Delay appearance so it doesn't block initial paint
  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <a
      href={buildWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="פתח שיחת וואטסאפ"
      className={cn(
        // Positioning: hidden on mobile (action bar covers it), visible md+
        "hidden md:flex fixed bottom-6 right-6 z-40",
        // Shape & color
        "items-center justify-center w-14 h-14 rounded-full",
        "bg-whatsapp hover:bg-whatsapp-hover text-white",
        "shadow-[var(--shadow-btn-whatsapp)] hover:shadow-[0_6px_20px_rgba(37,211,102,0.45)]",
        // Transition
        "transition-all duration-300",
        // Entry animation
        visible ? "scale-100 opacity-100" : "scale-75 opacity-0"
      )}
    >
      <MessageCircle className="w-7 h-7" />
    </a>
  );
}
