"use client";

import { useState, useMemo } from "react";
import { GalleryHero } from "@/components/gallery/gallery-hero";
import { GalleryStats } from "@/components/gallery/gallery-stats";
import { GalleryFilterBar } from "@/components/gallery/gallery-filter-bar";
import { GalleryBentoGrid } from "@/components/gallery/gallery-bento-grid";
import { GalleryLightbox } from "@/components/gallery/gallery-lightbox";
import { AdminEditButton } from "@/components/admin/admin-edit-button";
import type { GalleryItem } from "@/lib/supabase/queries/gallery";
import type { ServiceType } from "@/lib/validations";

interface GalleryClientProps {
  items: GalleryItem[];
  initialFilter?: ServiceType | "all";
  heroProps?: { badge?: string; title?: string; subtitle?: string };
  hideFilterBar?: boolean;
}

export function GalleryClient({
  items,
  initialFilter = "all",
  heroProps,
  hideFilterBar = false,
}: GalleryClientProps) {
  const [activeFilter, setActiveFilter] = useState<ServiceType | "all">(initialFilter);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const availableTypes = useMemo(() => {
    const types = new Set<string>();
    items.forEach((item) => {
      if (item.serviceType && item.serviceType !== "general") {
        types.add(item.serviceType);
      }
    });
    return types;
  }, [items]);

  const filteredItems = useMemo(() => {
    if (activeFilter === "all") return items;
    return items.filter((item) => item.serviceType === activeFilter);
  }, [items, activeFilter]);

  function handleItemClick(filteredIndex: number) {
    const item = filteredItems[filteredIndex];
    const realIndex = items.findIndex((i) => i.id === item.id);
    setLightboxIndex(realIndex);
  }

  return (
    <div className="relative">
      <AdminEditButton href="/admin/gallery" label="ניהול גלריה" />
      <GalleryHero {...heroProps} />
      <GalleryStats />
      {!hideFilterBar && (
        <GalleryFilterBar
          active={activeFilter}
          onChange={setActiveFilter}
          availableTypes={availableTypes}
        />
      )}
      <GalleryBentoGrid items={filteredItems} onItemClick={handleItemClick} />
      <GalleryLightbox
        items={items}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </div>
  );
}
