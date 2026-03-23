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

  return (
    <div className="container-site py-12 md:py-20">
      <AdminEditButton
        href={`/admin/pages/${page.id}`}
        label="עריכת דף"
      />
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold text-text-primary mb-3">
          {page.title}
        </h1>

        <PageSections sections={page.content.sections} />
      </div>
    </div>
  );
}
