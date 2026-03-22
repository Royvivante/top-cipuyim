import { CategoryForm } from "../category-form";

export const metadata = { title: "קטגוריה חדשה" };

export default function NewCategoryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">קטגוריה חדשה</h2>
        <p className="text-sm text-white/50">יצירת קטגוריה חדשה בקטלוג</p>
      </div>

      <CategoryForm mode="create" />
    </div>
  );
}
