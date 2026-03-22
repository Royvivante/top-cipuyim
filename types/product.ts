import type { VehicleMatch } from "./vehicle";

export interface ProductImage {
  src: string;
  alt: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  price: number;
  salePrice?: number;
  stock: number;
  categorySlug: string;
  images: ProductImage[];
  brand?: string;
  vehicleCompatibility: VehicleMatch[];
  requiresInstallation: boolean;
  deliveryDays: string;
  sku: string;
  tags: string[];
  isBestSeller: boolean;
  isNew: boolean;
  rating: number;
  reviewCount: number;
  purchasesThisMonth: number;
}

/** Utility type for catalog listing (lighter than full Product) */
export type ProductCard = Pick<
  Product,
  | "id"
  | "name"
  | "slug"
  | "shortDescription"
  | "price"
  | "salePrice"
  | "stock"
  | "categorySlug"
  | "brand"
  | "isBestSeller"
  | "isNew"
  | "rating"
  | "reviewCount"
  | "purchasesThisMonth"
  | "tags"
> & {
  image: ProductImage;
};
