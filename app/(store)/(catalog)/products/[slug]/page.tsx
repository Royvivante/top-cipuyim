import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  getProductBySlug,
  getRelatedProducts,
} from "@/lib/supabase/queries/products";
import { getProductUpsells } from "@/lib/supabase/queries/upsells";
import { createStaticClient } from "@/lib/supabase/server";
import { ProductDetailClient } from "./product-detail-client";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const supabase = createStaticClient();
  const { data } = await supabase.from("products").select("slug").eq("is_deleted", false);
  return (data ?? []).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "מוצר לא נמצא" };

  const effectivePrice = product.salePrice ?? product.price;

  return {
    title: product.name,
    description: product.shortDescription,
    openGraph: {
      title: `${product.name} | TOP ציפויים`,
      description: product.shortDescription,
      images: product.images[0] ? [{ url: product.images[0].src }] : undefined,
    },
    alternates: {
      canonical: `https://www.top-cipuyim.co.il/products/${product.slug}`,
    },
    other: {
      "product:price:amount": String(effectivePrice),
      "product:price:currency": "ILS",
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [related, upsells] = await Promise.all([
    getRelatedProducts(product, 4),
    getProductUpsells(product.id),
  ]);
  const effectivePrice = product.salePrice ?? product.price;

  // JSON-LD structured data for product
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    image: product.images.map((img) => img.src),
    sku: product.sku,
    brand: product.brand
      ? { "@type": "Brand", name: product.brand }
      : undefined,
    offers: {
      "@type": "Offer",
      price: effectivePrice,
      priceCurrency: "ILS",
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: "TOP ציפויים",
      },
    },
    aggregateRating:
      product.reviewCount > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
          }
        : undefined,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient product={product} relatedProducts={related} upsellProducts={upsells} />
    </>
  );
}
