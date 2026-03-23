import Image from "next/image";
import Link from "next/link";
import { getImageUrl } from "@/lib/utils/image";
import type { TypedPageSection } from "@/lib/cms/section-types";
import type {
  TextSectionContent,
  HeroSectionContent,
  ImageSectionContent,
  CtaSectionContent,
  FaqSectionContent,
  TestimonialsSectionContent,
  GallerySectionContent,
  TwoColumnsSectionContent,
} from "@/lib/cms/section-types";

export function PageSections({
  sections,
}: {
  sections: TypedPageSection[];
}) {
  if (sections.length === 0) return null;

  return (
    <div className="space-y-12">
      {sections.map((section) => (
        <SectionRenderer key={section.id} section={section} />
      ))}
    </div>
  );
}

function SectionRenderer({ section }: { section: TypedPageSection }) {
  switch (section.type) {
    case "text":
      return <TextSection content={section.content as unknown as TextSectionContent} />;
    case "hero":
      return <HeroSection content={section.content as unknown as HeroSectionContent} />;
    case "image":
      return <ImageSection content={section.content as unknown as ImageSectionContent} />;
    case "cta":
      return <CtaSection content={section.content as unknown as CtaSectionContent} />;
    case "faq":
      return <FaqSection content={section.content as unknown as FaqSectionContent} />;
    case "testimonials":
      return <TestimonialsSection content={section.content as unknown as TestimonialsSectionContent} />;
    case "gallery":
      return <GallerySection content={section.content as unknown as GallerySectionContent} />;
    case "two_columns":
      return <TwoColumnsSection content={section.content as unknown as TwoColumnsSectionContent} />;
    default:
      return null;
  }
}

// ── Text ──

function TextSection({ content }: { content: TextSectionContent }) {
  const { title, content: text, items, suffix } = content;
  const hasContent = title || text || (items && items.length > 0);
  if (!hasContent) return null;

  return (
    <section>
      {title && (
        <h2 className="text-xl font-semibold text-text-primary mb-3">
          {title}
        </h2>
      )}
      {text && (
        <p className="text-text-secondary leading-relaxed whitespace-pre-line">
          {text}
        </p>
      )}
      {items && items.length > 0 && (
        <ul className="mt-2 space-y-1.5 pr-5 list-disc list-inside text-text-secondary leading-relaxed">
          {items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      )}
      {suffix && (
        <p className="mt-3 text-text-secondary leading-relaxed whitespace-pre-line">
          {suffix}
        </p>
      )}
    </section>
  );
}

// ── Hero ──

function HeroSection({ content }: { content: HeroSectionContent }) {
  const { heading, subheading, imagePath, ctaText, ctaHref, overlay } = content;
  const bgUrl = imagePath ? getImageUrl(imagePath) : "";

  return (
    <section
      className="relative rounded-2xl overflow-hidden min-h-[280px] md:min-h-[360px] flex items-center justify-center text-center"
      style={bgUrl ? { backgroundImage: `url(${bgUrl})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
    >
      {overlay && bgUrl && (
        <div className="absolute inset-0 bg-black/50" />
      )}
      {!bgUrl && <div className="absolute inset-0 bg-gradient-to-br from-brand-orange/20 to-brand-black" />}
      <div className="relative z-10 px-6 py-12 max-w-2xl">
        {heading && (
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">
            {heading}
          </h2>
        )}
        {subheading && (
          <p className="text-lg text-white/80 mb-6">{subheading}</p>
        )}
        {ctaText && ctaHref && (
          <Link
            href={ctaHref}
            className="inline-block bg-brand-orange hover:bg-brand-orange-hover text-white font-semibold px-6 py-3 rounded-lg transition-colors"
          >
            {ctaText}
          </Link>
        )}
      </div>
    </section>
  );
}

// ── Image ──

function ImageSection({ content }: { content: ImageSectionContent }) {
  const { imagePath, alt, caption, fullWidth } = content;
  if (!imagePath) return null;

  const src = getImageUrl(imagePath);

  return (
    <figure className={fullWidth ? "-mx-4 md:-mx-0" : ""}>
      <div className="relative w-full overflow-hidden rounded-xl">
        <Image
          src={src}
          alt={alt || ""}
          width={1200}
          height={675}
          className="w-full h-auto object-cover"
        />
      </div>
      {caption && (
        <figcaption className="text-sm text-text-secondary mt-2 text-center">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

// ── CTA ──

function CtaSection({ content }: { content: CtaSectionContent }) {
  const { heading, text, buttonLabel, buttonHref, variant } = content;

  const isPrimary = variant !== "secondary";

  return (
    <section
      className={`rounded-2xl px-6 py-10 md:py-14 text-center ${
        isPrimary
          ? "bg-brand-orange/10 border border-brand-orange/20"
          : "bg-surface-elevated border border-surface-line"
      }`}
    >
      {heading && (
        <h2 className="text-2xl md:text-3xl font-bold text-text-primary mb-3">
          {heading}
        </h2>
      )}
      {text && (
        <p className="text-text-secondary max-w-xl mx-auto mb-6">
          {text}
        </p>
      )}
      {buttonLabel && buttonHref && (
        <Link
          href={buttonHref}
          className={`inline-block font-semibold px-6 py-3 rounded-lg transition-colors ${
            isPrimary
              ? "bg-brand-orange hover:bg-brand-orange-hover text-white"
              : "bg-white/10 hover:bg-white/20 text-text-primary border border-surface-line"
          }`}
        >
          {buttonLabel}
        </Link>
      )}
    </section>
  );
}

// ── FAQ ──

function FaqSection({ content }: { content: FaqSectionContent }) {
  const { heading, items } = content;
  if (!items || items.length === 0) return null;

  return (
    <section>
      {heading && (
        <h2 className="text-xl font-semibold text-text-primary mb-6">
          {heading}
        </h2>
      )}
      <div className="space-y-3">
        {items.map((item, i) => (
          <details
            key={i}
            className="group rounded-xl border border-surface-line bg-surface-elevated/50"
          >
            <summary className="cursor-pointer px-5 py-4 text-text-primary font-medium flex items-center justify-between gap-2 list-none [&::-webkit-details-marker]:hidden">
              {item.question}
              <span className="text-text-secondary transition-transform group-open:rotate-180 shrink-0">
                ▾
              </span>
            </summary>
            <div className="px-5 pb-4 text-text-secondary leading-relaxed whitespace-pre-line">
              {item.answer}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}

// ── Testimonials ──

function TestimonialsSection({
  content,
}: {
  content: TestimonialsSectionContent;
}) {
  const { heading, items } = content;
  if (!items || items.length === 0) return null;

  return (
    <section>
      {heading && (
        <h2 className="text-xl font-semibold text-text-primary mb-6">
          {heading}
        </h2>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item, i) => (
          <blockquote
            key={i}
            className="rounded-xl border border-surface-line bg-surface-elevated/50 p-5"
          >
            <p className="text-text-secondary leading-relaxed mb-3 whitespace-pre-line">
              &ldquo;{item.text}&rdquo;
            </p>
            <footer className="text-sm">
              <span className="font-semibold text-text-primary">
                {item.name}
              </span>
              {item.role && (
                <span className="text-text-secondary"> — {item.role}</span>
              )}
            </footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}

// ── Gallery ──

function GallerySection({ content }: { content: GallerySectionContent }) {
  const { heading, images, columns } = content;
  if (!images || images.length === 0) return null;

  const colsCls =
    columns === 2
      ? "grid-cols-1 sm:grid-cols-2"
      : columns === 4
        ? "grid-cols-2 md:grid-cols-4"
        : "grid-cols-2 md:grid-cols-3";

  return (
    <section>
      {heading && (
        <h2 className="text-xl font-semibold text-text-primary mb-6">
          {heading}
        </h2>
      )}
      <div className={`grid ${colsCls} gap-3`}>
        {images.map((img, i) => (
          <div key={i} className="relative aspect-[4/3] rounded-xl overflow-hidden">
            <Image
              src={getImageUrl(img.path)}
              alt={img.alt || ""}
              fill
              className="object-cover"
            />
          </div>
        ))}
      </div>
    </section>
  );
}

// ── Two Columns ──

function TwoColumnsSection({
  content,
}: {
  content: TwoColumnsSectionContent;
}) {
  const { rightTitle, rightContent, leftTitle, leftContent } = content;

  return (
    <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div>
        {rightTitle && (
          <h3 className="text-lg font-semibold text-text-primary mb-2">
            {rightTitle}
          </h3>
        )}
        {rightContent && (
          <p className="text-text-secondary leading-relaxed whitespace-pre-line">
            {rightContent}
          </p>
        )}
      </div>
      <div>
        {leftTitle && (
          <h3 className="text-lg font-semibold text-text-primary mb-2">
            {leftTitle}
          </h3>
        )}
        {leftContent && (
          <p className="text-text-secondary leading-relaxed whitespace-pre-line">
            {leftContent}
          </p>
        )}
      </div>
    </section>
  );
}
