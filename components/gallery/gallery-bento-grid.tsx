"use client";

import { LayoutGroup, AnimatePresence } from "framer-motion";
import { GalleryCard } from "./gallery-card";
import type { GalleryItem } from "@/lib/supabase/queries/gallery";

interface GalleryBentoGridProps {
  items: GalleryItem[];
  onItemClick: (index: number) => void;
  emptyStateText?: string;
}

export function GalleryBentoGrid({ items, onItemClick, emptyStateText }: GalleryBentoGridProps) {
  if (items.length === 0) {
    return (
      <div className="container-site py-20 text-center">
        <div className="max-w-md mx-auto">
          <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-white/20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z" />
            </svg>
          </div>
          <p className="text-text-secondary text-lg">
            {emptyStateText || "אין פריטים להצגה בקטגוריה זו"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-site pb-20">
      <LayoutGroup>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">
          <AnimatePresence mode="popLayout">
            {items.map((item, idx) => (
              <GalleryCard
                key={item.id}
                item={item}
                index={idx}
                onClick={() => onItemClick(idx)}
              />
            ))}
          </AnimatePresence>
        </div>
      </LayoutGroup>
    </div>
  );
}
