import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://dyzaozesqdcrjzxrpxhn.supabase.co";
const SUPABASE_SERVICE_ROLE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR5emFvemVzcWRjcmp6eHJweGhuIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NDE2NzMwMywiZXhwIjoyMDg5NzQzMzAzfQ.DSR49AEO5ltkjEOek2IaTFvXQYeBmsqY-JgBHkuZ35Q";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const TABLES = [
  "categories",
  "vehicle_makes",
  "vehicle_models",
  "products",
  "product_images",
  "product_vehicle_compatibility",
  "testimonials",
  "reviews",
  "faqs",
  "site_settings",
] as const;

async function main() {
  console.log("=".repeat(60));
  console.log("  SUPABASE SEED DATA VERIFICATION");
  console.log("=".repeat(60));

  // ---- 1. Row counts ----
  console.log("\n--- 1. ROW COUNTS ---\n");
  for (const table of TABLES) {
    const { count, error } = await supabase
      .from(table)
      .select("*", { count: "exact", head: true });

    if (error) {
      console.log(`  ${table}: ERROR - ${error.message}`);
    } else {
      console.log(`  ${table}: ${count} rows`);
    }
  }

  // ---- 2. Sample products ----
  console.log("\n--- 2. SAMPLE PRODUCTS (first 5) ---\n");
  const { data: products, error: prodErr } = await supabase
    .from("products")
    .select("name, slug, price, sku")
    .limit(5);

  if (prodErr) {
    console.log(`  ERROR: ${prodErr.message}`);
  } else if (products && products.length > 0) {
    console.table(products);
  } else {
    console.log("  No products found.");
  }

  // ---- 3. All categories ----
  console.log("\n--- 3. ALL CATEGORIES ---\n");
  const { data: categories, error: catErr } = await supabase
    .from("categories")
    .select("name, slug")
    .order("name");

  if (catErr) {
    console.log(`  ERROR: ${catErr.message}`);
  } else if (categories && categories.length > 0) {
    console.table(categories);
  } else {
    console.log("  No categories found.");
  }

  // ---- 4. Site settings ----
  console.log("\n--- 4. SITE SETTINGS ---\n");
  const { data: settings, error: setErr } = await supabase
    .from("site_settings")
    .select("*");

  if (setErr) {
    console.log(`  ERROR: ${setErr.message}`);
  } else if (settings && settings.length > 0) {
    for (const row of settings) {
      console.log(`  [${row.key ?? row.id}]`);
      const display = { ...row };
      if (typeof display.value === "object" && display.value !== null) {
        console.log(`    ${JSON.stringify(display.value, null, 4)}`);
      } else {
        for (const [k, v] of Object.entries(display)) {
          console.log(`    ${k}: ${JSON.stringify(v)}`);
        }
      }
    }
  } else {
    console.log("  No site_settings found.");
  }

  // ---- 5. Approval status for testimonials & reviews ----
  console.log("\n--- 5. APPROVAL STATUS CHECK ---\n");

  for (const table of ["testimonials", "reviews"] as const) {
    const { data: rows, error: err } = await supabase
      .from(table)
      .select("id, is_approved");

    if (err) {
      console.log(`  ${table}: ERROR - ${err.message}`);
      continue;
    }

    if (!rows || rows.length === 0) {
      console.log(`  ${table}: No rows found.`);
      continue;
    }

    const total = rows.length;
    const approved = rows.filter((r: any) => r.is_approved === true).length;
    const unapproved = rows.filter((r: any) => r.is_approved !== true);

    if (unapproved.length === 0) {
      console.log(
        `  ${table}: ALL ${total} rows have is_approved = true  [PASS]`
      );
    } else {
      console.log(
        `  ${table}: ${approved}/${total} approved. ${unapproved.length} NOT approved  [FAIL]`
      );
      console.log(
        `    Unapproved IDs: ${unapproved.map((r: any) => r.id).join(", ")}`
      );
    }
  }

  console.log("\n" + "=".repeat(60));
  console.log("  VERIFICATION COMPLETE");
  console.log("=".repeat(60) + "\n");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
