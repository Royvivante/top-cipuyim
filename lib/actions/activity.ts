"use server";

import { verifyAdmin } from "./helpers";

interface ActivityFilters {
  entity?: string;
  action?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}

interface ActivityLog {
  id: string;
  user_id: string;
  action: string;
  entity: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export async function getActivityLogs(filters: ActivityFilters): Promise<{
  items: ActivityLog[];
  total: number;
}> {
  const { supabase, error: authError } = await verifyAdmin();
  if (!supabase) return { items: [], total: 0 };

  const page = filters.page ?? 1;
  const limit = filters.limit ?? 30;
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabase
    .from("admin_logs")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (filters.entity) {
    query = query.eq("entity", filters.entity);
  }
  if (filters.action) {
    query = query.eq("action", filters.action);
  }
  if (filters.dateFrom) {
    query = query.gte("created_at", filters.dateFrom);
  }
  if (filters.dateTo) {
    query = query.lte("created_at", filters.dateTo + "T23:59:59");
  }

  const { data, count, error } = await query;

  if (error) {
    console.error("getActivityLogs error:", error);
    return { items: [], total: 0 };
  }

  return { items: (data ?? []) as ActivityLog[], total: count ?? 0 };
}
