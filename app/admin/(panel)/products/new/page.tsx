import { getSupabase } from "@/lib/supabase/queries/helpers";
import { ProductForm } from "../product-form";

export const metadata = { title: "מוצר חדש" };

export default async function NewProductPage() {
  const supabase = await getSupabase();

  const [categoriesRes, makesRes, modelsRes] = await Promise.allSettled([
    supabase
      .from("categories")
      .select("id, name")
      .order("sort_order", { ascending: true }),
    supabase
      .from("vehicle_makes")
      .select("id, name")
      .order("sort_order", { ascending: true }),
    supabase
      .from("vehicle_models")
      .select("id, make_id, name, year_from, year_to")
      .order("name", { ascending: true }),
  ]);

  const categories =
    categoriesRes.status === "fulfilled" ? categoriesRes.value.data ?? [] : [];
  const vehicleMakes =
    makesRes.status === "fulfilled" ? makesRes.value.data ?? [] : [];
  const vehicleModels =
    modelsRes.status === "fulfilled" ? modelsRes.value.data ?? [] : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">מוצר חדש</h2>
        <p className="text-sm text-white/50">יצירת מוצר חדש בקטלוג</p>
      </div>

      <ProductForm
        mode="create"
        categories={categories}
        vehicleMakes={vehicleMakes}
        vehicleModels={vehicleModels}
      />
    </div>
  );
}
