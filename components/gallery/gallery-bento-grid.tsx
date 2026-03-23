"use client";

import { LayoutGroup, AnimatePresence } from "framer-motion";
import { GalleryCard } from "./gallery-card";
import type { GalleryItem } from "@/lib/supabase/queries/gallery";

interface GalleryBentoGridProps {
  items: GalleryItem[];
  onItemClick: (index: number) => void;
}

export function GalleryBentoGrid({ items, onItemClick }: GalleryBentoGridProps) {
  if (items.length === 0) {
    return (
      <div className="container-site py-20 text-center">
        <p className="text-text-secondary text-lg">
          אין פריטים להצגה בקטגוריה זו
        </p>
      </div>
    );
  }

  return (
    <div className="container-site pb-16">
      <LayoutGroup>
        <div
          className="grid gap-3 md:gap-4"
          style={{
            gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
            gridAutoFlow: "dense",
          }}
        >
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
