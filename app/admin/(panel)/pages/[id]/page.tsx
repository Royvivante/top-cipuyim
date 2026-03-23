import { notFound } from "next/navigation";
import { getPageById } from "@/lib/supabase/queries/pages";
import { PageForm } from "../page-form";

export const metadata = { title: "עריכת דף" };

export default async function AdminEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const page = await getPageById(id);

  if (!page) notFound();

  return (
    <PageForm
      mode="edit"
      id={id}
      initial={{
        title: page.title,
        slug: page.slug,
        subtitle: "",
        seoTitle: page.seoTitle ?? "",
        seoDescription: page.seoDescription ?? "",
        isPublished: page.isPublished,
        sections: page.content.sections.map((s) => ({
          title: s.title ?? "",
          content: s.content ?? "",
          items: s.items ?? [],
          suffix: s.suffix ?? "",
        })),
      }}
    />
  );
}
