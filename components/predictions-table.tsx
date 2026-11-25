import type { Prediction } from "@/lib/queries"
import { formatNum, riskFill, riskLabel } from "@/lib/format"
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react"

function Trend({ trend }: { trend: string }) {
  if (trend === "rising")
    return (
      <span className="flex items-center gap-1 text-[var(--risk-5)]">
        <ArrowUpRight className="size-3.5" /> Rising
      </span>
    )
  if (trend === "falling")
    return (
      <span className="flex items-center gap-1 text-[var(--risk-1)]">
        <ArrowDownRight className="size-3.5" /> Falling
      </span>
    )
  return (
    <span className="flex items-center gap-1 text-muted-foreground">
      <Minus className="size-3.5" /> Stable
    </span>
  )
}

export function PredictionsTable({ predictions }: { predictions: Prediction[] }) {
  return (
    <div className="min-w-0 rounded-lg border border-border bg-card">
      <div className="border-b border-border p-4">
        <h2 className="text-sm font-semibold text-foreground">Predictive Hotspot Forecast</h2>
        <p className="text-xs text-muted-foreground">
          Highest-risk state × vector combinations for the next 7 days
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-[11px] uppercase tracking-wide text-muted-foreground">
              <th className="px-4 py-2 font-medium">Jurisdiction</th>
              <th className="px-4 py-2 font-medium">Vector</th>
              <th className="px-4 py-2 font-medium">Risk</th>
              <th className="px-4 py-2 text-right font-medium">Forecast</th>
              <th className="px-4 py-2 text-right font-medium">Conf.</th>
              <th className="hidden px-4 py-2 font-medium md:table-cell">Trend</th>
              <th className="hidden px-4 py-2 font-medium lg:table-cell">Primary driver</th>
            </tr>
          </thead>
          <tbody>
            {predictions.map((p) => (
              <tr key={p.id} className="border-b border-border/60 last:border-0 hover:bg-secondary/40">
                <td className="px-4 py-2.5">
                  <span className="text-foreground">{p.stateName}</span>
                  <span className="ml-1.5 font-mono text-[10px] text-muted-foreground">{p.code}</span>
                </td>
                <td className="px-4 py-2.5 text-muted-foreground">{p.category}</td>
                <td className="px-4 py-2.5">
                  <span className="flex items-center gap-2">
                    <span
                      className="inline-flex w-11 justify-center rounded px-1.5 py-0.5 font-mono text-xs font-semibold text-background"
                      style={{ background: riskFill(p.riskScore) }}
                    >
                      {p.riskScore.toFixed(1)}
                    </span>
                    <span className="hidden text-[11px] text-muted-foreground xl:inline">
                      {riskLabel(p.riskScore)}
                    </span>
                  </span>
                </td>
                <td className="px-4 py-2.5 text-right font-mono text-foreground">{formatNum(p.predicted)}</td>
                <td className="px-4 py-2.5 text-right font-mono text-muted-foreground">{p.confidence.toFixed(0)}%</td>
                <td className="hidden px-4 py-2.5 text-xs md:table-cell">
                  <Trend trend={p.trend} />
                </td>
                <td className="hidden max-w-[240px] truncate px-4 py-2.5 text-xs text-muted-foreground lg:table-cell">
                  {p.primaryDriver}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
