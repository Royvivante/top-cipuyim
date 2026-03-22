import { AlertTriangle } from "lucide-react";

interface AdminErrorProps {
  message?: string;
}

export function AdminError({ message = "שגיאה בטעינת הנתונים. נסו לרענן את הדף." }: AdminErrorProps) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3">
      <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
      <p className="text-sm text-red-400">{message}</p>
    </div>
  );
}
