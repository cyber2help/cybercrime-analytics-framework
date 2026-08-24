"use client"

import { useMemo, useState } from "react"
import type { TrendPoint } from "@/lib/queries"
import { formatNum } from "@/lib/format"

const W = 760
const H = 220
const PAD = { top: 16, right: 12, bottom: 24, left: 36 }

export function TrendChart({ data }: { data: TrendPoint[] }) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)

  const { pathArea, pathLine, points, maxY, ticks } = useMemo(() => {
    const innerW = W - PAD.left - PAD.right
    const innerH = H - PAD.top - PAD.bottom
    const maxY = Math.max(1, ...data.map((d) => d.count))
    const stepX = data.length > 1 ? innerW / (data.length - 1) : innerW
    const pts = data.map((d, i) => ({
      x: PAD.left + i * stepX,
      y: PAD.top + innerH - (d.count / maxY) * innerH,
      d,
      i,
    }))
    const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")
    const area =
      `M${pts[0]?.x.toFixed(1)},${(PAD.top + innerH).toFixed(1)} ` +
      pts.map((p) => `L${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ") +
      ` L${pts[pts.length - 1]?.x.toFixed(1)},${(PAD.top + innerH).toFixed(1)} Z`
    const ticks = [0, 0.5, 1].map((t) => ({
      y: PAD.top + innerH - t * innerH,
      v: Math.round(t * maxY),
    }))
    return { pathArea: area, pathLine: line, points: pts, maxY, ticks }
  }, [data])

  const hovered = hoverIdx != null ? points[hoverIdx] : null

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full"
        role="img"
        aria-label="National cybercrime complaint volume over the last 60 days"
        onMouseLeave={() => setHoverIdx(null)}
        onMouseMove={(e) => {
          const svg = e.currentTarget
          const rect = svg.getBoundingClientRect()
          const x = ((e.clientX - rect.left) / rect.width) * W
          let best = 0
          let bestD = Infinity
          points.forEach((p) => {
            const dd = Math.abs(p.x - x)
            if (dd < bestD) {
              bestD = dd
              best = p.i
            }
          })
          setHoverIdx(best)
        }}
      >
        <defs>
          <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {ticks.map((t, i) => (
          <g key={i}>
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={t.y}
              y2={t.y}
              stroke="var(--border)"
              strokeWidth={1}
            />
            <text x={PAD.left - 6} y={t.y + 3} textAnchor="end" className="fill-muted-foreground" style={{ fontSize: 9 }}>
              {formatNum(t.v)}
            </text>
          </g>
        ))}

        <path d={pathArea} fill="url(#trendFill)" />
        <path d={pathLine} fill="none" stroke="var(--primary)" strokeWidth={2} />

        {hovered && (
          <g>
            <line
              x1={hovered.x}
              x2={hovered.x}
              y1={PAD.top}
              y2={H - PAD.bottom}
              stroke="var(--foreground)"
              strokeOpacity={0.3}
              strokeWidth={1}
            />
            <circle cx={hovered.x} cy={hovered.y} r={3.5} fill="var(--primary)" stroke="var(--background)" strokeWidth={1.5} />
          </g>
        )}
      </svg>

      {hovered && (
        <div className="pointer-events-none absolute -top-1 rounded-md border border-border bg-popover/95 px-2 py-1 text-xs shadow-lg" style={{ left: `${(hovered.x / W) * 100}%`, transform: "translateX(-50%)" }}>
          <span className="font-mono text-foreground">{formatNum(hovered.d.count)}</span>
          <span className="ml-1 text-muted-foreground">on {hovered.d.day.slice(5)}</span>
        </div>
      )}
    </div>
  )
}
