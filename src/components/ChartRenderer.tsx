"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ChartSpec } from "@/lib/api";

const COLORS = ["#0f766e", "#0891b2", "#16a34a", "#d97706", "#dc2626", "#7c3aed"];

const tooltipStyle = {
  borderRadius: "12px",
  border: "1px solid #e2e8f0",
  boxShadow: "0 4px 12px rgb(15 23 42 / 0.08)",
  fontSize: "13px",
};

interface ChartRendererProps {
  chart: ChartSpec;
  height?: number;
}

export default function ChartRenderer({ chart, height = 300 }: ChartRendererProps) {
  const { chart_type, data, x_key, y_key, title } = chart;

  if (!data?.length) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-500">
        No chart data available
      </div>
    );
  }

  return (
    <div className="w-full">
      <h3 className="mb-1 text-base font-semibold text-slate-800">{title}</h3>
      <p className="mb-4 text-xs text-slate-400">{data.length} data points</p>
      <ResponsiveContainer width="100%" height={height}>
        {chart_type === "line" ? (
          <LineChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis
              dataKey={x_key}
              tick={{ fontSize: 12, fill: "#64748b" }}
              axisLine={{ stroke: "#e2e8f0" }}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 12, fill: "#64748b" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip contentStyle={tooltipStyle} />
            <Line
              type="monotone"
              dataKey={y_key}
              stroke="#0f766e"
              strokeWidth={2.5}
              dot={{ r: 4, fill: "#0f766e", strokeWidth: 0 }}
              activeDot={{ r: 6, fill: "#0d9488" }}
            />
          </LineChart>
        ) : chart_type === "pie" ? (
          <PieChart>
            <Pie
              data={data}
              dataKey={y_key}
              nameKey={x_key}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={95}
              paddingAngle={3}
              label={({ name, percent }) =>
                `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
              }
              labelLine={{ stroke: "#94a3b8", strokeWidth: 1 }}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="none" />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
            <Legend
              verticalAlign="bottom"
              iconType="circle"
              wrapperStyle={{ fontSize: "12px", paddingTop: "12px" }}
            />
          </PieChart>
        ) : (
          <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis
              dataKey={x_key}
              tick={{ fontSize: 12, fill: "#64748b" }}
              axisLine={{ stroke: "#e2e8f0" }}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 12, fill: "#64748b" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#f8fafc" }} />
            <Bar dataKey={y_key} radius={[6, 6, 0, 0]} maxBarSize={48}>
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}

interface DashboardChartProps {
  title: string;
  data: Record<string, string | number>[];
  xKey: string;
  yKey: string;
  type?: "line" | "bar" | "pie";
}

export function DashboardChart({
  title,
  data,
  xKey,
  yKey,
  type = "bar",
}: DashboardChartProps) {
  return (
    <div className="card p-6 transition-shadow hover:shadow-md">
      <ChartRenderer
        chart={{
          chart_type: type,
          title,
          x_key: xKey,
          y_key: yKey,
          data,
        }}
      />
    </div>
  );
}
