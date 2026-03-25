"use server";

import { searchProducts } from "@/lib/supabase/queries/products";
import { searchRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "./helpers";
import type { Product } from "@/types/product";

export async function searchProductsAction(
  query: string,
  limit: number = 8
): Promise<Product[]> {
  // Rate limit search to prevent abuse
  const ip = await getClientIp();
  const rl = searchRateLimit.check(`search:${ip}`);
  if (!rl.allowed) return [];

  // Cap limit to prevent excessive data fetching
  const safeLimit = Math.min(Math.max(limit, 1), 20);
  return searchProducts(query, safeLimit);
}
