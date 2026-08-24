import type { NationalStats } from "@/lib/queries"
import { formatINR, formatNum } from "@/lib/format"
import { Activity, IndianRupee, Siren, TrendingUp, ShieldAlert } from "lucide-react"

function pctChange(recent: number, prior: number) {
  if (prior === 0) return recent > 0 ? 100 : 0
  return ((recent - prior) / prior) * 100
}

export function StatCards({ stats }: { stats: NationalStats }) {
  const change = pctChange(stats.recentComplaints, stats.priorComplaints)
  const cards = [
    {
      label: "Complaints (14d)",
      value: formatNum(stats.recentComplaints),
      sub: `${change >= 0 ? "+" : ""}${change.toFixed(1)}% vs prior 14d`,
      up: change >= 0,
      icon: Activity,
    },
    {
      label: "Projected loss (14d)",
      value: formatINR(stats.recentLoss),
      sub: `${formatINR(stats.totalLoss)} on record`,
      up: null,
      icon: IndianRupee,
    },
    {
      label: "Avg risk index",
      value: stats.avgRisk.toFixed(1),
      sub: `${stats.highRiskStates} states at high+ risk`,
      up: stats.avgRisk >= 50,
      icon: TrendingUp,
    },
    {
      label: "Active alerts",
      value: formatNum(stats.activeAlerts),
      sub: "awaiting LEA action",
      up: stats.activeAlerts > 0,
      icon: Siren,
    },
    {
      label: "Total complaints",
      value: formatNum(stats.totalComplaints),
      sub: "120-day window",
      up: null,
      icon: ShieldAlert,
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
      {cards.map((c) => (
        <div key={c.label} className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wide text-muted-foreground">{c.label}</span>
            <c.icon className="size-4 text-muted-foreground" />
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold text-foreground">{c.value}</div>
          <div
            className={`mt-1 text-[11px] ${
              c.up === null
                ? "text-muted-foreground"
                : c.up
                  ? "text-[var(--risk-5)]"
                  : "text-[var(--risk-1)]"
            }`}
          >
            {c.sub}
          </div>
        </div>
      ))}
    </div>
  )
}
