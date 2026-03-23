import { ActivityLogClient } from "./activity-log-client";

export const metadata = { title: "יומן פעילות" };

export default function ActivityPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">יומן פעילות</h2>
        <p className="text-sm text-white/50">כל הפעולות שבוצעו בפאנל הניהול</p>
      </div>
      <ActivityLogClient />
    </div>
  );
}
