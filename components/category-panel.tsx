import type { CategoryStat } from "@/lib/queries"
import { formatINR, formatNum, riskFill } from "@/lib/format"
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react"

function Trend({ trend }: { trend: string }) {
  if (trend === "rising") return <ArrowUpRight className="size-3.5 text-[var(--risk-5)]" />
  if (trend === "falling") return <ArrowDownRight className="size-3.5 text-[var(--risk-1)]" />
  return <Minus className="size-3.5 text-muted-foreground" />
}

export function CategoryPanel({ categories }: { categories: CategoryStat[] }) {
  const maxRecent = Math.max(1, ...categories.map((c) => c.recent))

  return (
    <div className="min-w-0 rounded-lg border border-border bg-card p-4">
      <h2 className="text-sm font-semibold text-foreground">Threat Vector Breakdown</h2>
      <p className="mb-3 text-xs text-muted-foreground">Last 14 days by crime category</p>
      <ul className="flex flex-col gap-2.5">
        {categories.map((c) => (
          <li key={c.category}>
            <div className="mb-1 flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5">
                <Trend trend={c.trend} />
                <span className="text-foreground">{c.category}</span>
              </div>
              <div className="flex items-center gap-3 font-mono text-[11px] text-muted-foreground">
                <span className="text-foreground">{formatNum(c.recent)}</span>
                <span className="hidden sm:inline">{formatINR(c.loss)}</span>
                <span
                  className="w-9 rounded px-1 text-center text-background"
                  style={{ background: riskFill(c.avgRisk) }}
                >
                  {c.avgRisk.toFixed(0)}
                </span>
              </div>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full"
                style={{ width: `${(c.recent / maxRecent) * 100}%`, background: riskFill(c.avgRisk) }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
