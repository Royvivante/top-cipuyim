"use client";

import { useState } from "react";
import {
  DollarSign,
  ShoppingCart,
  TrendingUp,
  BarChart3,
  Target,
  Clock,
  Package,
  FolderOpen,
  Star,
  MessageSquare,
  HelpCircle,
  FileText,
  Eye,
  Repeat,
  Users,
} from "lucide-react";
import type { DashboardMetrics } from "@/lib/actions/dashboard";

const ICONS: Record<string, React.ElementType> = {
  Package,
  FolderOpen,
  Star,
  MessageSquare,
  HelpCircle,
  FileText,
};

interface ContentCard {
  label: string;
  value: number;
  icon: string;
  href: string;
}

interface Props {
  metrics7d: DashboardMetrics;
  metrics30d: DashboardMetrics;
  contentCards: ContentCard[];
}

export function DashboardClient({ metrics7d, metrics30d, contentCards }: Props) {
  const [period, setPeriod] = useState<"7d" | "30d">("7d");
  const metrics = period === "7d" ? metrics7d : metrics30d;

  const kpiCards = [
    {
      label: "הכנסות",
      value: `₪${metrics.totalRevenue.toLocaleString()}`,
      icon: DollarSign,
    },
    {
      label: "הזמנות היום",
      value: metrics.ordersToday.toString(),
      icon: ShoppingCart,
    },
    {
      label: "הזמנות השבוע",
      value: metrics.ordersThisWeek.toString(),
      icon: TrendingUp,
    },
    {
      label: "ממוצע הזמנה",
      value: `₪${Math.round(metrics.averageOrderValue).toLocaleString()}`,
      icon: BarChart3,
    },
    {
      label: "אחוז המרה",
      value: `${metrics.conversionRate.toFixed(1)}%`,
      icon: Target,
    },
    {
      label: "ממתינות / נטושות / מורשות",
      value: `${metrics.pendingOrders} / ${metrics.abandonedOrders} / ${metrics.authorizedOrders}`,
      icon: Clock,
    },
    {
      label: "לקוחות חוזרים",
      value: `${metrics.repeatCustomerRate.toFixed(1)}%`,
      icon: Repeat,
    },
    {
      label: "LTV ממוצע",
      value: `₪${Math.round(metrics.averageLTV).toLocaleString()}`,
      icon: Users,
    },
  ];

  const maxRevenue = Math.max(...metrics.revenueByDay.map((d) => d.revenue), 1);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white mb-1">דשבורד</h2>
          <p className="text-sm text-white/50">סקירת מכירות וביצועים</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setPeriod("7d")}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              period === "7d"
                ? "bg-brand-orange text-white"
                : "bg-white/5 text-white/60 hover:bg-white/10"
            }`}
          >
            7 ימים
          </button>
          <button
            onClick={() => setPeriod("30d")}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              period === "30d"
                ? "bg-brand-orange text-white"
                : "bg-white/5 text-white/60 hover:bg-white/10"
            }`}
          >
            30 ימים
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4">
        {kpiCards.map((card) => (
          <div
            key={card.label}
            className="flex flex-col items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-5"
          >
            <div className="w-10 h-10 rounded-lg bg-brand-orange/10 flex items-center justify-center">
              <card.icon className="w-5 h-5 text-brand-orange" strokeWidth={1.8} />
            </div>
            <div className="text-center">
              <p className="text-xl font-black font-accent text-ltr text-white">
                {card.value}
              </p>
              <p className="text-xs text-white/50 mt-0.5">{card.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Revenue Chart */}
      <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5">
        <h3 className="text-sm font-semibold text-white/60 mb-4">
          הכנסות לפי יום ({period === "7d" ? "7 ימים" : "30 ימים"})
        </h3>
        <div className="flex items-end gap-1 h-48">
          {metrics.revenueByDay.map((day) => {
            const heightPercent = (day.revenue / maxRevenue) * 100;
            const dateLabel = new Date(day.date).toLocaleDateString("he-IL", {
              day: "numeric",
              month: "numeric",
            });
            return (
              <div
                key={day.date}
                className="flex-1 flex flex-col items-center gap-1 min-w-0"
              >
                <div
                  className="w-full bg-brand-orange rounded-t transition-all duration-300 min-h-[2px]"
                  style={{ height: `${Math.max(heightPercent, 1)}%` }}
                  title={`₪${day.revenue.toLocaleString()} | ${day.orderCount} הזמנות`}
                />
                {(period === "7d" || metrics.revenueByDay.length <= 14) && (
                  <span className="text-[10px] text-white/30 truncate w-full text-center">
                    {dateLabel}
                  </span>
                )}
              </div>
            );
          })}
        </div>
        {period === "30d" && metrics.revenueByDay.length > 14 && (
          <div className="flex justify-between mt-1">
            <span className="text-[10px] text-white/30">
              {new Date(metrics.revenueByDay[0]?.date).toLocaleDateString("he-IL", {
                day: "numeric",
                month: "numeric",
              })}
            </span>
            <span className="text-[10px] text-white/30">
              {new Date(
                metrics.revenueByDay[metrics.revenueByDay.length - 1]?.date
              ).toLocaleDateString("he-IL", { day: "numeric", month: "numeric" })}
            </span>
          </div>
        )}
      </div>

      {/* Top 5 Products */}
      {metrics.topProducts.length > 0 && (
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5">
          <h3 className="text-sm font-semibold text-white/60 mb-4">
            מוצרים מובילים
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-right py-2 px-3 text-white/50 font-medium">
                    מוצר
                  </th>
                  <th className="text-right py-2 px-3 text-white/50 font-medium">
                    כמות
                  </th>
                  <th className="text-right py-2 px-3 text-white/50 font-medium">
                    הכנסות
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {metrics.topProducts.map((product) => (
                  <tr key={product.name}>
                    <td className="py-2.5 px-3 text-white">{product.name}</td>
                    <td className="py-2.5 px-3 text-white/70 font-accent text-ltr">
                      {product.totalSold}
                    </td>
                    <td className="py-2.5 px-3 text-white font-bold tabular-nums-ltr">
                      ₪{product.revenue.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Revenue by UTM Source */}
      {metrics.revenueBySource.length > 0 && (
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5">
          <h3 className="text-sm font-semibold text-white/60 mb-4">
            הכנסות לפי מקור תנועה
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-right py-2 px-3 text-white/50 font-medium">מקור</th>
                  <th className="text-right py-2 px-3 text-white/50 font-medium">הזמנות</th>
                  <th className="text-right py-2 px-3 text-white/50 font-medium">הכנסות</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {metrics.revenueBySource.map((row) => (
                  <tr key={row.source}>
                    <td className="py-2.5 px-3 text-white font-accent text-ltr">{row.source}</td>
                    <td className="py-2.5 px-3 text-white/70 font-accent text-ltr">{row.orderCount}</td>
                    <td className="py-2.5 px-3 text-white font-bold tabular-nums-ltr">₪{row.revenue.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Content Stats */}
      <div>
        <h3 className="text-sm font-semibold text-white/40 mb-3">תוכן באתר</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {contentCards.map((card) => {
            const Icon = ICONS[card.icon] ?? Package;
            return (
              <a
                key={card.label}
                href={card.href}
                className="group flex flex-col items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-5 hover:border-brand-orange/30 hover:bg-white/[0.07] transition-all duration-200"
              >
                <div className="w-10 h-10 rounded-lg bg-brand-orange/10 flex items-center justify-center group-hover:bg-brand-orange/20 transition-colors">
                  <Icon
                    className="w-5 h-5 text-brand-orange"
                    strokeWidth={1.8}
                  />
                </div>
                <div className="text-center">
                  <p className="text-2xl font-black font-accent text-ltr text-white">
                    {card.value}
                  </p>
                  <p className="text-xs text-white/50 mt-0.5">{card.label}</p>
                </div>
              </a>
            );
          })}
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-sm font-semibold text-white/40 mb-3">פעולות מהירות</h3>
        <div className="flex flex-wrap gap-3">
          <a
            href="/admin/products"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/10 bg-white/5 text-sm text-white/70 hover:text-white hover:border-white/20 transition-colors"
          >
            <Package className="w-4 h-4" />
            ניהול מוצרים
          </a>
          <a
            href="/admin/homepage"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/10 bg-white/5 text-sm text-white/70 hover:text-white hover:border-white/20 transition-colors"
          >
            <Eye className="w-4 h-4" />
            עריכת עמוד הבית
          </a>
          <a
            href="/admin/settings"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/10 bg-white/5 text-sm text-white/70 hover:text-white hover:border-white/20 transition-colors"
          >
            <FolderOpen className="w-4 h-4" />
            הגדרות אתר
          </a>
        </div>
      </div>
    </div>
  );
}
