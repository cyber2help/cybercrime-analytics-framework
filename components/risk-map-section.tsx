"use client"

import { useState } from "react"
import type { StateRisk } from "@/lib/queries"
import { IndiaHeatmap } from "./india-heatmap"
import { riskFill, riskLabel, formatNum } from "@/lib/format"
import { ArrowDownRight, ArrowUpRight, Minus, MapPin } from "lucide-react"

const LEGEND = [
  { label: "Low", range: "0–29", tier: 1 },
  { label: "Guarded", range: "30–44", tier: 2 },
  { label: "Elevated", range: "45–59", tier: 3 },
  { label: "High", range: "60–74", tier: 4 },
  { label: "Critical", range: "75+", tier: 5 },
] as const

function TrendIcon({ trend }: { trend: string }) {
  if (trend === "rising") return <ArrowUpRight className="size-4 text-[var(--risk-5)]" />
  if (trend === "falling") return <ArrowDownRight className="size-4 text-[var(--risk-1)]" />
  return <Minus className="size-4 text-muted-foreground" />
}

export function RiskMapSection({ states }: { states: StateRisk[] }) {
  const [selectedCode, setSelectedCode] = useState<string | null>(null)
  const selected = states.find((s) => s.code === selectedCode) ?? null
  const ranked = [...states].sort((a, b) => b.riskScore - a.riskScore)

  return (
    <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
      {/* Map */}
      <div className="rounded-lg border border-border bg-card p-4">
        <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-foreground">National Risk Heatmap</h2>
            <p className="text-xs text-muted-foreground">
              Predicted 7-day cybercrime risk index by state. Click a state to inspect.
            </p>
          </div>
          <span className="rounded border border-primary/20 bg-primary/[0.06] px-2 py-1 font-mono text-[9px] uppercase tracking-wider text-primary">
            State model · 7 days
          </span>
        </div>
        <IndiaHeatmap states={states} selectedCode={selectedCode} onSelect={setSelectedCode} />
        <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 sm:flex sm:flex-wrap sm:items-center sm:gap-x-3">
          {LEGEND.map((l) => (
            <div key={l.tier} className="flex items-center gap-1.5">
              <span
                className="size-2.5 shrink-0 rounded-sm"
                style={{ background: `var(--risk-${l.tier})` }}
                aria-hidden
              />
              <span className="text-[10px] text-muted-foreground">{l.label}</span>
              <span className="font-mono text-[9px] text-muted-foreground/70">{l.range}</span>
            </div>
          ))}
          <span className="col-span-2 pt-1 font-mono text-[9px] text-muted-foreground sm:ml-auto sm:pt-0 sm:text-[10px]">
            Risk index · 0–100
          </span>
        </div>
      </div>

      {/* Detail / ranking */}
      <div className="rounded-lg border border-border bg-card p-4">
        {selected ? (
          <StateDetail state={selected} onClear={() => setSelectedCode(null)} />
        ) : (
          <div>
            <h2 className="mb-1 text-sm font-semibold text-foreground">State Risk Ranking</h2>
            <p className="mb-3 text-xs text-muted-foreground">
              Highest predicted-risk jurisdictions. Select any row or map region for detail.
            </p>
            <ol className="flex flex-col gap-1">
              {ranked.slice(0, 10).map((s, i) => (
                <li key={s.code}>
                  <button
                    onClick={() => setSelectedCode(s.code)}
                    className="flex w-full items-center gap-3 rounded-md border border-transparent px-2 py-2 text-left transition-colors hover:border-border hover:bg-secondary/60"
                  >
                    <span className="w-5 font-mono text-xs text-muted-foreground">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ background: riskFill(s.riskScore) }}
                      aria-hidden
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-foreground">{s.name}</span>
                      <span className="block truncate text-[11px] text-muted-foreground">
                        {s.topCategory}
                      </span>
                    </span>
                    <TrendIcon trend={s.trend} />
                    <span className="w-12 text-right font-mono text-sm font-semibold text-foreground">
                      {s.riskScore.toFixed(1)}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  )
}

function StateDetail({ state, onClear }: { state: StateRisk; onClear: () => void }) {
  return (
    <div>
      <div className="mb-3 flex items-start justify-between">
        <div className="flex items-center gap-2">
          <MapPin className="size-4 text-primary" />
          <div>
            <h2 className="text-sm font-semibold text-foreground">{state.name}</h2>
            <p className="font-mono text-[11px] text-muted-foreground">
              {state.region} region · {state.code}
            </p>
          </div>
        </div>
        <button
          onClick={onClear}
          className="rounded-md border border-border px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-secondary"
        >
          Back to ranking
        </button>
      </div>

      <div className="mb-4 flex items-center gap-3 rounded-md border border-border bg-secondary/40 p-3">
        <div
          className="flex size-14 flex-col items-center justify-center rounded-md font-mono text-background"
          style={{ background: riskFill(state.riskScore) }}
        >
          <span className="text-lg font-bold leading-none">{state.riskScore.toFixed(0)}</span>
          <span className="text-[9px] leading-none">RISK</span>
        </div>
        <div>
          <div className="text-sm font-semibold text-foreground">{riskLabel(state.riskScore)} exposure</div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <TrendIcon trend={state.trend} />
            <span className="capitalize">{state.trend} trajectory (WoW)</span>
          </div>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3">
        <Metric label="Complaints (14d)" value={formatNum(state.recentComplaints)} />
        <Metric label="Forecast (7d)" value={formatNum(state.predicted)} />
        <Metric label="Total on record" value={formatNum(state.totalComplaints)} />
        <Metric label="Dominant vector" value={state.topCategory} small />
      </dl>
    </div>
  )
}

function Metric({ label, value, small }: { label: string; value: string; small?: boolean }) {
  return (
    <div className="rounded-md border border-border bg-background/40 p-3">
      <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className={`mt-1 font-mono font-semibold text-foreground ${small ? "text-xs" : "text-lg"}`}>
        {value}
      </dd>
    </div>
  )
}
