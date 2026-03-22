import { getSupabase } from "@/lib/supabase/queries/helpers";
import { AdminError } from "../../components/admin-error";
import { SettingsForm } from "./settings-form";

export const metadata = { title: "הגדרות" };

export default async function AdminSettingsPage() {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("site_settings")
    .select("data")
    .eq("id", "00000000-0000-0000-0000-000000000001")
    .single();

  if (error) console.error("AdminSettings error:", error);

  const settings = (data?.data ?? {}) as Record<string, unknown>;

  return (
    <div className="space-y-8 max-w-3xl">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white">הגדרות אתר</h2>
        <p className="text-sm text-white/50">הגדרות כלליות, פרטי קשר ו-SEO</p>
      </div>

      {error && <AdminError message="שגיאה בטעינת ההגדרות" />}

      <SettingsForm settings={settings} />
    </div>
  );
}
