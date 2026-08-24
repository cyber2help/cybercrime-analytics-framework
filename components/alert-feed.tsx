"use client"

import { useState, useTransition } from "react"
import type { AlertRow } from "@/lib/queries"
import { setAlertStatus } from "@/app/actions/alerts"
import { timeAgo } from "@/lib/format"
import { ShieldAlert, Check, Archive, ChevronDown, Radio } from "lucide-react"

const SEVERITY: Record<string, { label: string; color: string }> = {
  critical: { label: "CRITICAL", color: "var(--risk-5)" },
  high: { label: "HIGH", color: "var(--risk-4)" },
  moderate: { label: "MODERATE", color: "var(--risk-3)" },
  low: { label: "LOW", color: "var(--risk-1)" },
}

export function AlertFeed({ alerts }: { alerts: AlertRow[] }) {
  const [tab, setTab] = useState<"active" | "all">("active")
  const visible = tab === "active" ? alerts.filter((a) => a.status !== "resolved") : alerts

  return (
    <div className="flex h-full flex-col rounded-lg border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border p-4">
        <div className="flex items-center gap-2">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-[var(--risk-5)] opacity-70" />
            <span className="relative inline-flex size-2 rounded-full bg-[var(--risk-5)]" />
          </span>
          <h2 className="text-sm font-semibold text-foreground">LEA Alert Console</h2>
        </div>
        <div className="flex overflow-hidden rounded-md border border-border text-[11px]">
          {(["active", "all"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-2.5 py-1 capitalize transition-colors ${
                tab === t ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 divide-y divide-border overflow-y-auto" style={{ maxHeight: 720 }}>
        {visible.length === 0 && (
          <div className="p-6 text-center text-sm text-muted-foreground">No alerts in this view.</div>
        )}
        {visible.map((a) => (
          <AlertItem key={a.id} alert={a} />
        ))}
      </div>
    </div>
  )
}

function AlertItem({ alert }: { alert: AlertRow }) {
  const [open, setOpen] = useState(false)
  const [pending, startTransition] = useTransition()
  const sev = SEVERITY[alert.severity] ?? SEVERITY.moderate

  function act(status: "acknowledged" | "resolved") {
    startTransition(() => setAlertStatus(alert.id, status))
  }

  return (
    <div
      className={`p-3.5 transition-opacity ${alert.status === "resolved" ? "opacity-55" : ""} ${
        pending ? "opacity-50" : ""
      }`}
    >
      <div className="flex items-start gap-2.5">
        <ShieldAlert className="mt-0.5 size-4 shrink-0" style={{ color: sev.color }} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className="rounded px-1.5 py-0.5 font-mono text-[9px] font-bold text-background"
              style={{ background: sev.color }}
            >
              {sev.label}
            </span>
            <span className="font-mono text-[10px] text-muted-foreground">{alert.code}</span>
            {alert.status !== "active" && (
              <span className="rounded border border-border px-1.5 py-0.5 text-[9px] uppercase text-muted-foreground">
                {alert.status}
              </span>
            )}
            <span className="ml-auto text-[10px] text-muted-foreground">{timeAgo(alert.createdAt)}</span>
          </div>
          <p className="mt-1.5 text-sm leading-snug text-foreground">{alert.title}</p>

          <button
            onClick={() => setOpen((o) => !o)}
            className="mt-1 flex items-center gap-1 text-[11px] text-primary hover:underline"
          >
            <ChevronDown className={`size-3 transition-transform ${open ? "rotate-180" : ""}`} />
            {open ? "Hide" : "Intel & action"}
          </button>

          {open && (
            <div className="mt-2 space-y-2 rounded-md border border-border bg-background/40 p-2.5 text-xs">
              <p className="leading-relaxed text-muted-foreground">{alert.description}</p>
              <div className="flex items-start gap-1.5 rounded bg-secondary/50 p-2">
                <Radio className="mt-0.5 size-3.5 shrink-0 text-primary" />
                <p className="leading-relaxed text-foreground">{alert.recommendedAction}</p>
              </div>
            </div>
          )}

          <div className="mt-2 flex gap-2">
            <button
              onClick={() => act("acknowledged")}
              disabled={pending || alert.status === "acknowledged"}
              className="flex items-center gap-1 rounded-md border border-border px-2 py-1 text-[11px] text-foreground transition-colors hover:bg-secondary disabled:opacity-40"
            >
              <Check className="size-3" /> Acknowledge
            </button>
            <button
              onClick={() => act("resolved")}
              disabled={pending || alert.status === "resolved"}
              className="flex items-center gap-1 rounded-md border border-border px-2 py-1 text-[11px] text-foreground transition-colors hover:bg-secondary disabled:opacity-40"
            >
              <Archive className="size-3" /> Resolve
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
