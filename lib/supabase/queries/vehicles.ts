import { getSupabase } from "./helpers";
import type { VehicleData, VehicleModel } from "@/types/vehicle";

export async function getVehicleMakes(): Promise<string[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("vehicle_makes")
    .select("name")
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("getVehicleMakes error:", error);
    return [];
  }

  return data.map((row) => row.name);
}

export async function getModelsByMake(make: string): Promise<VehicleModel[]> {
  const supabase = await getSupabase();

  // Resolve make_id
  const { data: makeRow } = await supabase
    .from("vehicle_makes")
    .select("id")
    .eq("name", make)
    .single();

  if (!makeRow) return [];

  const { data, error } = await supabase
    .from("vehicle_models")
    .select("name, year_from, year_to")
    .eq("make_id", makeRow.id)
    .order("name", { ascending: true });

  if (error) {
    console.error("getModelsByMake error:", error);
    return [];
  }

  // Convert year_from/year_to to years[] array to match VehicleModel interface
  return data.map((row) => ({
    name: row.name,
    years: Array.from(
      { length: row.year_to - row.year_from + 1 },
      (_, i) => row.year_from + i
    ),
  }));
}

export async function getYearsByMakeModel(
  make: string,
  model: string
): Promise<number[]> {
  const models = await getModelsByMake(make);
  const found = models.find((m) => m.name === model);
  return found?.years ?? [];
}

/** Full vehicle data tree — same shape as data/vehicles.ts */
export async function getAllVehicles(): Promise<VehicleData[]> {
  const supabase = await getSupabase();

  const { data: makes, error: makesError } = await supabase
    .from("vehicle_makes")
    .select("id, name")
    .order("sort_order", { ascending: true });

  if (makesError || !makes) {
    console.error("getAllVehicles makes error:", makesError);
    return [];
  }

  const { data: models, error: modelsError } = await supabase
    .from("vehicle_models")
    .select("make_id, name, year_from, year_to")
    .order("name", { ascending: true });

  if (modelsError || !models) {
    console.error("getAllVehicles models error:", modelsError);
    return [];
  }

  // Group models by make
  const modelsByMake = new Map<string, VehicleModel[]>();
  for (const m of models) {
    const list = modelsByMake.get(m.make_id) ?? [];
    list.push({
      name: m.name,
      years: Array.from(
        { length: m.year_to - m.year_from + 1 },
        (_, i) => m.year_from + i
      ),
    });
    modelsByMake.set(m.make_id, list);
  }

  return makes.map((make) => ({
    make: make.name,
    models: modelsByMake.get(make.id) ?? [],
  }));
}
