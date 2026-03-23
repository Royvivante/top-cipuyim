import { getSupabase } from "./helpers";

export interface NavLink {
  label: string;
  href: string;
  isExternal: boolean;
  target: string;
  groupKey: string;
}

export async function getNavLinks(): Promise<NavLink[]> {
  const supabase = await getSupabase();

  const { data, error } = await supabase
    .from("nav_links")
    .select("label, href, is_external, target, group_key")
    .eq("is_visible", true)
    .order("group_key")
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("getNavLinks error:", error);
    return [];
  }

  return (data ?? []).map((row) => ({
    label: row.label,
    href: row.href,
    isExternal: row.is_external,
    target: row.target,
    groupKey: row.group_key,
  }));
}
