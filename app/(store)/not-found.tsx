import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "404 — הדף לא נמצא",
};

export default function NotFound() {
  return (
    <div className="container-site flex flex-col items-center justify-center min-h-[60vh] py-20 text-center">
      <p className="text-8xl font-black font-accent text-ltr text-brand-orange mb-4">
        404
      </p>
      <h1 className="text-h2 text-brand-white mb-3">הדף לא נמצא</h1>
      <p className="text-text-secondary max-w-md mb-8">
        הדף שחיפשתם לא קיים, הועבר או נמחק. בואו נחזיר אתכם למסלול.
      </p>
      <div className="flex flex-col sm:flex-row gap-3">
        <Link
          href="/"
          className="flex items-center justify-center gap-2 bg-brand-orange hover:bg-brand-orange-hover active:bg-brand-orange-active text-white font-bold py-3 px-6 rounded-lg shadow-[var(--shadow-btn-primary)] hover:shadow-[var(--shadow-btn-primary-hover)] transition-all duration-200"
        >
          לדף הבית
        </Link>
        <Link
          href="/products"
          className="flex items-center justify-center gap-2 py-3 px-6 rounded-lg border border-surface-line text-text-secondary hover:text-brand-white hover:border-brand-white/30 font-medium transition-all duration-200"
        >
          לקטלוג המוצרים
        </Link>
      </div>
    </div>
  );
}
