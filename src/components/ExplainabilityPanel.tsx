"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, Filter, Layers, ListOrdered, Sparkles } from "lucide-react";
import type { Explainability } from "@/lib/api";

interface ExplainabilityPanelProps {
  explainability: Explainability;
}

export default function ExplainabilityPanel({ explainability }: ExplainabilityPanelProps) {
  const [open, setOpen] = useState(false);

  const activeFilters = Object.entries(explainability.filters_applied).filter(
    ([, v]) => v !== null && v !== undefined && v !== "" && !(Array.isArray(v) && v.length === 0)
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50/80">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-slate-100/80"
      >
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-teal-600" />
          <span className="text-sm font-semibold text-slate-800">How this answer was computed</span>
        </div>
        {open ? (
          <ChevronDown className="h-4 w-4 text-slate-400" />
        ) : (
          <ChevronRight className="h-4 w-4 text-slate-400" />
        )}
      </button>

      {open && (
        <div className="animate-fade-in space-y-4 border-t border-slate-200/80 px-4 py-4 text-sm">
          <p className="leading-relaxed text-slate-600">{explainability.interpretation}</p>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl bg-white p-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                <Layers className="h-3.5 w-3.5" />
                Metrics
              </div>
              <ul className="mt-2 space-y-1 text-slate-600">
                {explainability.metrics.map((m) => (
                  <li key={m} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-teal-500" />
                    {m}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-white p-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                <Layers className="h-3.5 w-3.5" />
                Dimensions
              </div>
              <ul className="mt-2 space-y-1 text-slate-600">
                {explainability.dimensions.length ? (
                  explainability.dimensions.map((d) => (
                    <li key={d} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-sky-500" />
                      {d}
                    </li>
                  ))
                ) : (
                  <li className="text-slate-400">None</li>
                )}
              </ul>
            </div>
          </div>

          {activeFilters.length > 0 && (
            <div className="rounded-xl bg-white p-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                <Filter className="h-3.5 w-3.5" />
                Filters Applied
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {activeFilters.map(([k, v]) => (
                  <span
                    key={k}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-600"
                  >
                    <span className="font-medium text-slate-500">{k}</span>
                    {Array.isArray(v) ? v.join(", ") : String(v)}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-xl bg-white p-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
              <ListOrdered className="h-3.5 w-3.5" />
              Query Plan
            </div>
            <ol className="mt-2 space-y-2">
              {explainability.query_plan.map((step, i) => (
                <li key={i} className="flex gap-3 text-slate-600">
                  <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-teal-100 text-xs font-semibold text-teal-700">
                    {i + 1}
                  </span>
                  <span className="pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
