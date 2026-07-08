"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Package,
  Timer,
  TrendingUp,
} from "lucide-react";

interface KpiCardsProps {
  kpis: {
    total_orders: number;
    delivered_orders: number;
    delayed_orders: number;
    on_time_delivery_rate: number;
    avg_delivery_time_days: number;
  };
}

const cards = [
  {
    key: "total_orders" as const,
    label: "Total Orders",
    suffix: "",
    icon: Package,
    accent: "from-slate-500 to-slate-700",
    bg: "bg-slate-50",
    text: "text-slate-700",
  },
  {
    key: "delivered_orders" as const,
    label: "Delivered",
    suffix: "",
    icon: CheckCircle2,
    accent: "from-emerald-500 to-emerald-700",
    bg: "bg-emerald-50",
    text: "text-emerald-700",
  },
  {
    key: "delayed_orders" as const,
    label: "Delayed",
    suffix: "",
    icon: AlertTriangle,
    accent: "from-amber-500 to-amber-700",
    bg: "bg-amber-50",
    text: "text-amber-700",
  },
  {
    key: "on_time_delivery_rate" as const,
    label: "On-Time Rate",
    suffix: "%",
    icon: TrendingUp,
    accent: "from-teal-500 to-teal-700",
    bg: "bg-teal-50",
    text: "text-teal-700",
  },
  {
    key: "avg_delivery_time_days" as const,
    label: "Avg Delivery",
    suffix: " days",
    icon: Timer,
    accent: "from-sky-500 to-sky-700",
    bg: "bg-sky-50",
    text: "text-sky-700",
  },
];

export default function KpiCards({ kpis }: KpiCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon;
        const value = kpis[card.key];
        return (
          <div
            key={card.key}
            className="group card p-5 transition-shadow hover:shadow-md"
          >
            <div className="flex items-start justify-between">
              <div className={`rounded-xl p-2.5 ${card.bg}`}>
                <Icon className={`h-5 w-5 ${card.text}`} />
              </div>
              <Clock className="h-3.5 w-3.5 text-slate-300 opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
            <p className="mt-4 text-sm font-medium text-slate-500">{card.label}</p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              {typeof value === "number" && card.suffix === "%" ? value.toFixed(1) : value}
              {card.suffix}
            </p>
            <div className={`mt-3 h-1 w-12 rounded-full bg-gradient-to-r ${card.accent} opacity-60`} />
          </div>
        );
      })}
    </div>
  );
}
