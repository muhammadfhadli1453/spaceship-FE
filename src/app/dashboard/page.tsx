"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { DashboardChart } from "@/components/ChartRenderer";
import KpiCards from "@/components/KpiCards";
import NavBar from "@/components/NavBar";
import PageHeader from "@/components/ui/PageHeader";
import { DashboardSkeleton } from "@/components/ui/LoadingState";
import { fetchCharts, fetchKpis, isAuthenticated, type ChartsData, type KpiData } from "@/lib/api";

export default function DashboardPage() {
  const router = useRouter();
  const [kpis, setKpis] = useState<KpiData | null>(null);
  const [charts, setCharts] = useState<ChartsData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  function loadData() {
    setLoading(true);
    setError("");
    Promise.all([fetchKpis(), fetchCharts()])
      .then(([k, c]) => {
        setKpis(k);
        setCharts(c);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/login");
      return;
    }
    loadData();
  }, [router]);

  return (
    <div className="min-h-screen bg-slate-50">
      <NavBar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <PageHeader
          title="Operations Dashboard"
          description="Real-time logistics KPIs and performance trends across your order network."
        >
          <button
            onClick={loadData}
            disabled={loading}
            className="btn-secondary !py-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </PageHeader>

        {error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading && (
          <div className="mt-8">
            <DashboardSkeleton />
          </div>
        )}

        {!loading && kpis && (
          <section className="mt-8 animate-fade-in">
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Key Metrics
            </h2>
            <KpiCards kpis={kpis} />
          </section>
        )}

        {!loading && charts && (
          <section className="mt-10 animate-fade-in">
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Performance Charts
            </h2>
            <div className="grid gap-6 lg:grid-cols-2">
              <DashboardChart
                title={charts.order_volume_over_time.label}
                data={charts.order_volume_over_time.data}
                xKey="month"
                yKey="count"
                type="line"
              />
              <DashboardChart
                title={charts.delivery_performance.label}
                data={charts.delivery_performance.data}
                xKey="status"
                yKey="count"
                type="pie"
              />
              <div className="lg:col-span-2">
                <DashboardChart
                  title={charts.carrier_breakdown.label}
                  data={charts.carrier_breakdown.data}
                  xKey="carrier"
                  yKey="count"
                  type="bar"
                />
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
