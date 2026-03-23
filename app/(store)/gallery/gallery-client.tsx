"use client";

import { useState, useMemo } from "react";
import { GalleryHero } from "@/components/gallery/gallery-hero";
import { GalleryStats } from "@/components/gallery/gallery-stats";
import { GalleryFilterBar } from "@/components/gallery/gallery-filter-bar";
import { GalleryBentoGrid } from "@/components/gallery/gallery-bento-grid";
import { GalleryLightbox } from "@/components/gallery/gallery-lightbox";
import { GalleryPageCta } from "@/components/gallery/gallery-page-cta";
import { AdminEditButton } from "@/components/admin/admin-edit-button";
import type { GalleryItem } from "@/lib/supabase/queries/gallery";
import type { GalleryPageConfig } from "@/lib/supabase/queries/gallery-config";
import type { ServiceType } from "@/lib/validations";

interface GalleryClientProps {
  items: GalleryItem[];
  config: GalleryPageConfig;
  initialFilter?: ServiceType | "all";
  heroProps?: { badge?: string; title?: string; subtitle?: string };
  hideFilterBar?: boolean;
}

export function GalleryClient({
  items,
  config,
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

  // Use heroProps override (for service pages) or config hero
  const hero = heroProps || config.hero;

  // Render sections in config order
  const sectionRenderers: Record<string, () => React.ReactNode> = {
    hero: () => (
      <GalleryHero
        key="hero"
        badge={hero.badge}
        title={hero.title}
        subtitle={hero.subtitle}
      />
    ),
    stats: () => <GalleryStats key="stats" stats={config.stats} />,
    filters: () =>
      !hideFilterBar ? (
        <GalleryFilterBar
          key="filters"
          active={activeFilter}
          onChange={setActiveFilter}
          availableTypes={availableTypes}
          filterLabels={config.filterLabels}
        />
      ) : null,
    grid: () => (
      <GalleryBentoGrid
        key="grid"
        items={filteredItems}
        onItemClick={handleItemClick}
        emptyStateText={config.emptyStateText}
      />
    ),
    cta: () => (
      <GalleryPageCta
        key="cta"
        heading={config.cta.heading}
        text={config.cta.text}
        buttonLabel={config.cta.buttonLabel}
        buttonHref={config.cta.buttonHref}
      />
    ),
  };

  return (
    <div className="relative">
      <AdminEditButton href="/admin/gallery-page" label="עריכת עמוד הגלריה" />
      {config.sections.map((sectionKey) => {
        const render = sectionRenderers[sectionKey];
        return render ? render() : null;
      })}
      <GalleryLightbox
        items={items}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </div>
  );
}
