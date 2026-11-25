"use client"

import { useMemo, useState } from "react"
import type { TrendPoint } from "@/lib/queries"
import { formatNum } from "@/lib/format"

const W = 820
const H = 250
const PAD = { top: 18, right: 16, bottom: 38, left: 48 }
const DAY_MS = 24 * 60 * 60 * 1000

function formatDay(day: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${day}T00:00:00Z`))
}

export function TrendChart({ data }: { data: TrendPoint[] }) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)

  const { pathArea, pathLine, points, ticks, dateTicks } = useMemo(() => {
    const end = new Date()
    end.setUTCHours(0, 0, 0, 0)
    const start = new Date(end.getTime() - 59 * DAY_MS)
    const recordsByDay = new Map(data.map((point) => [point.day, point]))
    const series = data.length
      ? Array.from({ length: 60 }, (_, index) => {
          const date = new Date(start.getTime() + index * DAY_MS)
          const day = date.toISOString().slice(0, 10)
          return recordsByDay.get(day) ?? { day, count: 0, loss: 0 }
        })
      : []

    const innerW = W - PAD.left - PAD.right
    const innerH = H - PAD.top - PAD.bottom
    const maxY = Math.max(1, ...series.map((point) => point.count))
    const points = series.map((point, index) => ({
      x: PAD.left + (index / 59) * innerW,
      y: PAD.top + innerH - (point.count / maxY) * innerH,
      d: point,
      i: index,
    }))
    const pathLine = points
      .map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(1)},${point.y.toFixed(1)}`)
      .join(" ")
    const pathArea = points.length
      ? `M${points[0].x.toFixed(1)},${(PAD.top + innerH).toFixed(1)} ${points
          .map((point) => `L${point.x.toFixed(1)},${point.y.toFixed(1)}`)
          .join(" ")} L${points[points.length - 1].x.toFixed(1)},${(PAD.top + innerH).toFixed(1)} Z`
      : ""
    const tickValues = series.length
      ? [...new Set([0, 0.25, 0.5, 0.75, 1].map((ratio) => Math.round(ratio * maxY)))]
      : [0]
    const ticks = tickValues.map((value) => ({
      y: PAD.top + innerH - (value / maxY) * innerH,
      value,
    }))
    const dateTicks = [0, 14, 29, 44, 59].map((index) => ({
      x: PAD.left + (index / 59) * innerW,
      label: formatDay(new Date(start.getTime() + index * DAY_MS).toISOString().slice(0, 10)),
    }))

    return { pathArea, pathLine, points, ticks, dateTicks }
  }, [data])

  const hovered = hoverIdx != null ? points[hoverIdx] : null

  return (
    <div className="relative w-full">
      <div className="mb-2 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
        <span>Complaints per day</span>
        <span>60-day reporting window · IST</span>
      </div>
      <div className="relative">
        <div className="pointer-events-none absolute left-0 top-[7.2%] bottom-[15.2%] z-10 flex flex-col justify-between font-mono text-[10px] text-muted-foreground">
          {[...ticks].reverse().map((tick) => (
            <span key={tick.value} className="bg-card/80 pr-1">
              {formatNum(tick.value)}
            </span>
          ))}
        </div>
        <svg
          viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full"
        role="img"
        aria-label={
          data.length
            ? "Daily cybercrime complaint counts over the last 60 days"
            : "No complaint records are available for the selected 60-day period"
        }
        onMouseLeave={() => setHoverIdx(null)}
        onMouseMove={(event) => {
          if (!points.length) return
          const rect = event.currentTarget.getBoundingClientRect()
          const x = ((event.clientX - rect.left) / rect.width) * W
          const index = Math.max(0, Math.min(59, Math.round(((x - PAD.left) / (W - PAD.left - PAD.right)) * 59)))
          setHoverIdx(index)
        }}
      >
        <defs>
          <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {ticks.map((tick) => (
          <g key={tick.value}>
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={tick.y}
              y2={tick.y}
              stroke="var(--border)"
              strokeWidth={1}
              strokeDasharray={tick.value === 0 ? undefined : "3 5"}
            />
          </g>
        ))}

        {dateTicks.map((tick, index) => (
          <g key={`${tick.label}-${index}`}>
            <line x1={tick.x} x2={tick.x} y1={H - PAD.bottom} y2={H - PAD.bottom + 4} stroke="var(--border)" />
          </g>
        ))}

        {points.length > 0 && (
          <>
            <path d={pathArea} fill="url(#trendFill)" />
            <path d={pathLine} fill="none" stroke="var(--primary)" strokeWidth={2.5} strokeLinejoin="round" />
          </>
        )}

        {hovered && (
          <g>
            <line
              x1={hovered.x}
              x2={hovered.x}
              y1={PAD.top}
              y2={H - PAD.bottom}
              stroke="var(--foreground)"
              strokeOpacity={0.28}
              strokeWidth={1}
              strokeDasharray="3 4"
            />
            <circle cx={hovered.x} cy={hovered.y} r={4} fill="var(--primary)" stroke="var(--background)" strokeWidth={2} />
          </g>
        )}
        </svg>
      </div>
      <div className="flex justify-between pl-[5.85%] pr-[1.95%] font-mono text-[10px] text-muted-foreground">
        {dateTicks.map((tick, index) => (
          <span key={`${tick.label}-${index}`}>{tick.label}</span>
        ))}
      </div>

      {data.length === 0 && (
        <div className="pointer-events-none absolute inset-x-0 top-[42%] flex justify-center px-4 text-center">
          <div className="rounded-md border border-border/80 bg-background/95 px-4 py-3 shadow-sm">
            <p className="text-xs font-medium text-foreground">No complaint records in this period</p>
            <p className="mt-1 text-[10px] text-muted-foreground">No data is not an indication of zero risk.</p>
          </div>
        </div>
      )}

      {hovered && (
        <div
          className="pointer-events-none absolute top-7 z-10 rounded-md border border-border bg-popover/95 px-2.5 py-1.5 text-xs shadow-lg"
          style={{ left: `${(hovered.x / W) * 100}%`, transform: "translateX(-50%)" }}
        >
          <span className="font-mono font-semibold text-foreground">{formatNum(hovered.d.count)}</span>
          <span className="ml-1.5 text-muted-foreground">complaints · {formatDay(hovered.d.day)}</span>
        </div>
      )}
    </div>
  )
}
