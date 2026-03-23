import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedPage } from "@/lib/supabase/queries/pages";
import { PageSections } from "@/components/cms/page-sections";
import { AdminEditButton } from "@/components/admin/admin-edit-button";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPublishedPage(slug);

  if (!page) return {};

  return {
    title: page.seoTitle || `${page.title} | TOP ציפויים`,
    description: page.seoDescription || undefined,
  };
}

export default async function DynamicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await getPublishedPage(slug);

  if (!page) notFound();

  // Check if first section is a hero (renders full-width)
  const firstIsHero =
    page.content.sections.length > 0 &&
    page.content.sections[0].type === "hero";

  return (
    <div>
      <AdminEditButton
        href={`/admin/pages/${page.id}`}
        label="עריכת דף"
      />

      {/* Page title — skip if hero is first (hero has its own heading) */}
      {!firstIsHero && (
        <div className="container-site pt-12 md:pt-20">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-3xl md:text-4xl font-bold text-text-primary mb-8">
              {page.title}
            </h1>
          </div>
        </div>
      )}

      <div className="container-site pb-12 md:pb-20">
        <div className="max-w-3xl mx-auto">
          <PageSections sections={page.content.sections} />
        </div>
      </div>
    </div>
  );
}
