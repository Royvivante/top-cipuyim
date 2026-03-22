"use server";

import { searchProducts } from "@/lib/supabase/queries/products";
import type { Product } from "@/types/product";

export async function searchProductsAction(
  query: string,
  limit: number = 8
): Promise<Product[]> {
  return searchProducts(query, limit);
}
