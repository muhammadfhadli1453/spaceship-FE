"use client";

import { TableProperties } from "lucide-react";

interface DataTableProps {
  data: Record<string, unknown>[];
  maxRows?: number;
}

function formatColumnName(col: string) {
  return col.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function DataTable({ data, maxRows = 50 }: DataTableProps) {
  if (!data?.length) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
        No underlying data available
      </div>
    );
  }

  const rows = data.slice(0, maxRows);
  const columns = Object.keys(rows[0]);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
      <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50/80 px-4 py-2.5">
        <TableProperties className="h-4 w-4 text-slate-400" />
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Underlying Data
        </span>
        <span className="ml-auto text-xs text-slate-400">
          {Math.min(maxRows, data.length)} of {data.length} rows
        </span>
      </div>
      <div className="overflow-x-auto scrollbar-thin">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/50">
              {columns.map((col) => (
                <th
                  key={col}
                  className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  {formatColumnName(col)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {rows.map((row, i) => (
              <tr key={i} className="transition-colors hover:bg-teal-50/30">
                {columns.map((col) => (
                  <td key={col} className="whitespace-nowrap px-4 py-2.5 text-slate-700">
                    {String(row[col] ?? "—")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.length > maxRows && (
        <p className="border-t border-slate-100 bg-slate-50/50 px-4 py-2 text-xs text-slate-400">
          Showing first {maxRows} of {data.length} rows
        </p>
      )}
    </div>
  );
}
