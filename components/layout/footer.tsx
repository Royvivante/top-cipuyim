import Link from "next/link";
import Image from "next/image";
import { Phone, Mail, MapPin, Clock } from "lucide-react";
import { getSiteSettings } from "@/lib/supabase/queries/settings";
import { getCategories } from "@/lib/supabase/queries/categories";
import type { NavLink } from "@/lib/supabase/queries/navigation";

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="17.5" cy="6.5" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.71a8.2 8.2 0 0 0 4.76 1.52V6.78a4.83 4.83 0 0 1-1-.09z" />
    </svg>
  );
}

function YoutubeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19.1c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.43z" />
      <path d="m9.75 15.02 5.75-3.27-5.75-3.27v6.54z" className="fill-brand-black" />
    </svg>
  );
}

export async function Footer({
  infoLinks,
  legalLinks,
}: {
  infoLinks: NavLink[];
  legalLinks: NavLink[];
}) {
  const results = await Promise.allSettled([
    getSiteSettings(),
    getCategories(),
  ]);

  const config = results[0].status === "fulfilled" ? results[0].value : null;
  const categories = results[1].status === "fulfilled" ? results[1].value : [];

  if (results[0].status === "rejected") console.error("Footer settings error:", results[0].reason);
  if (results[1].status === "rejected") console.error("Footer categories error:", results[1].reason);

  if (!config) return null;

  const SOCIAL_LINKS = [
    { label: "Facebook", href: config.social.facebook, icon: FacebookIcon },
    { label: "Instagram", href: config.social.instagram, icon: InstagramIcon },
    { label: "TikTok", href: config.social.tiktok, icon: TikTokIcon },
    { label: "YouTube", href: config.social.youtube, icon: YoutubeIcon },
  ];

  return (
    <footer className="bg-surface-darker border-t border-surface-line">
      <div className="container-site py-12 md:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
          {/* Col 1: Brand */}
          <div>
            <Link href="/" className="inline-block mb-3">
              <Image
                src="/logo.png"
                alt="TOP ציפויים"
                width={140}
                height={50}
                className="h-10 w-auto"
              />
            </Link>
            <p className="text-text-secondary text-sm leading-relaxed mb-5">
              {config.tagline}. מומחים בהתקנה מקצועית עם אחריות מלאה —
              משלוחים לכל הארץ.
            </p>
            {/* Social icons */}
            <div className="flex items-center gap-3">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 flex items-center justify-center rounded-lg bg-surface-elevated text-text-secondary hover:text-brand-orange hover:bg-brand-orange-subtle transition-colors duration-150"
                  aria-label={social.label}
                >
                  <social.icon />
                </a>
              ))}
            </div>
          </div>

          {/* Col 2: Categories */}
          <div>
            <h3 className="text-sm font-semibold text-text-primary mb-4">
              קטגוריות
            </h3>
            <ul className="space-y-2.5">
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/products?categories=${cat.slug}`}
                    className="text-sm text-text-secondary hover:text-brand-orange transition-colors duration-150"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Info + Legal */}
          <div>
            <h3 className="text-sm font-semibold text-text-primary mb-4">
              מידע
            </h3>
            <ul className="space-y-2.5">
              {infoLinks.map((link) => {
                const Tag = link.isExternal ? "a" : Link;
                const extraProps = link.isExternal
                  ? { href: link.href, target: link.target, rel: "noopener noreferrer" }
                  : { href: link.href };
                return (
                  <li key={link.href}>
                    <Tag
                      {...extraProps}
                      className="text-sm text-text-secondary hover:text-brand-orange transition-colors duration-150"
                    >
                      {link.label}
                    </Tag>
                  </li>
                );
              })}
              {legalLinks.map((link) => {
                const Tag = link.isExternal ? "a" : Link;
                const extraProps = link.isExternal
                  ? { href: link.href, target: link.target, rel: "noopener noreferrer" }
                  : { href: link.href };
                return (
                  <li key={link.href}>
                    <Tag
                      {...extraProps}
                      className="text-sm text-text-secondary hover:text-brand-orange transition-colors duration-150"
                    >
                      {link.label}
                    </Tag>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Col 4: Contact */}
          <div>
            <h3 className="text-sm font-semibold text-text-primary mb-4">
              צור קשר
            </h3>
            <ul className="space-y-3">
              <li>
                <a
                  href={`tel:${config.phoneRaw}`}
                  className="flex items-center gap-2.5 text-sm text-text-secondary hover:text-brand-orange transition-colors duration-150"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  <span className="tabular-nums-ltr">{config.phone}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${config.email}`}
                  className="flex items-center gap-2.5 text-sm text-text-secondary hover:text-brand-orange transition-colors duration-150"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  <span className="text-ltr">{config.email}</span>
                </a>
              </li>
              {config.address && (
                <li className="flex items-start gap-2.5 text-sm text-text-secondary">
                  <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{config.address}</span>
                </li>
              )}
              <li className="flex items-start gap-2.5 text-sm text-text-secondary">
                <Clock className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p>א׳–ה׳: {config.hours.weekdays}</p>
                  <p>ו׳: {config.hours.friday}</p>
                  <p>שבת: {config.hours.saturday}</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Copyright bar */}
      <div className="border-t border-surface-line">
        <div className="container-site py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-text-secondary">
          <p>
            © {new Date().getFullYear()} {config.nameHe}. כל הזכויות שמורות.
          </p>
          <p>
            משלוח חינם בהזמנה מעל{" "}
            <span className="tabular-nums-ltr">₪{config.shipping.freeThreshold}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
