import type { PageSectionData } from "@/lib/supabase/queries/pages";

export function PageSections({
  sections,
}: {
  sections: PageSectionData[];
}) {
  if (sections.length === 0) return null;

  return (
    <div className="space-y-8">
      {sections.map((section, idx) => (
        <section key={idx}>
          {section.title && (
            <h2 className="text-xl font-semibold text-text-primary mb-3">
              {section.title}
            </h2>
          )}

          {section.content && (
            <p className="text-text-secondary leading-relaxed whitespace-pre-line">
              {section.content}
            </p>
          )}

          {section.items && section.items.length > 0 && (
            <ul className="mt-2 space-y-1.5 pr-5 list-disc list-inside text-text-secondary leading-relaxed">
              {section.items.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          )}

          {section.suffix && (
            <p className="mt-3 text-text-secondary leading-relaxed whitespace-pre-line">
              {section.suffix}
            </p>
          )}
        </section>
      ))}
    </div>
  );
}
