"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { geoMercator, geoPath } from "d3-geo"
import { feature } from "topojson-client"
import type { StateRisk } from "@/lib/queries"
import { riskFill, riskLabel, formatNum } from "@/lib/format"

const WIDTH = 620
const HEIGHT = 700

// topojson uses "OD" for Odisha; our DB uses "OR"
function normalizeId(id: string): string {
  return id === "OD" ? "OR" : id
}

type GeoShape = {
  code: string
  name: string
  d: string
  cx: number
  cy: number
}

export function IndiaHeatmap({
  states,
  selectedCode,
  onSelect,
}: {
  states: StateRisk[]
  selectedCode: string | null
  onSelect: (code: string | null) => void
}) {
  const [shapes, setShapes] = useState<GeoShape[] | null>(null)
  const [hover, setHover] = useState<{ code: string; x: number; y: number } | null>(null)
  const wrapRef = useRef<HTMLDivElement>(null)

  const riskByCode = useMemo(() => {
    const m = new Map<string, StateRisk>()
    for (const s of states) m.set(s.code, s)
    return m
  }, [states])

  useEffect(() => {
    let active = true
    fetch("/data/india-states.json")
      .then((r) => r.json())
      .then((topo) => {
        if (!active) return
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const geo = feature(topo, (topo as any).objects.india) as any
        const projection = geoMercator().fitSize([WIDTH, HEIGHT], geo)
        const path = geoPath(projection)
        const out: GeoShape[] = []
        for (const f of geo.features) {
          const id = normalizeId(f.id ?? "")
          if (!id || id === "-99") continue
          const d = path(f)
          const c = path.centroid(f)
          if (!d) continue
          out.push({
            code: id,
            name: f.properties?.name ?? id,
            d,
            cx: c[0],
            cy: c[1],
          })
        }
        setShapes(out)
      })
      .catch(() => setShapes([]))
    return () => {
      active = false
    }
  }, [])

  const hovered = hover ? riskByCode.get(hover.code) : null
  const hoveredShape = hover ? shapes?.find((s) => s.code === hover.code) : null

  return (
    <div ref={wrapRef} className="relative w-full">
      {!shapes && (
        <div className="flex h-[420px] items-center justify-center text-sm text-muted-foreground">
          Loading geospatial layer…
        </div>
      )}
      {shapes && (
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="h-auto w-full"
          role="img"
          aria-label="Predictive cybercrime risk heatmap of India by state"
        >
          <g>
            {shapes.map((s) => {
              const risk = riskByCode.get(s.code)
              const score = risk?.riskScore ?? 0
              const active = hover?.code === s.code
              const selected = selectedCode === s.code
              const hasData = !!risk
              return (
                <path
                  key={s.code}
                  d={s.d}
                  fill={hasData ? riskFill(score) : "var(--muted)"}
                  fillOpacity={hasData ? (active || selected ? 1 : 0.82) : 0.35}
                  stroke={selected ? "var(--foreground)" : "var(--background)"}
                  strokeWidth={selected ? 1.6 : 0.5}
                  className="cursor-pointer transition-[fill-opacity,stroke-width] duration-150"
                  onMouseEnter={(e) => {
                    const rect = wrapRef.current?.getBoundingClientRect()
                    setHover({
                      code: s.code,
                      x: rect ? e.clientX - rect.left : 0,
                      y: rect ? e.clientY - rect.top : 0,
                    })
                  }}
                  onMouseMove={(e) => {
                    const rect = wrapRef.current?.getBoundingClientRect()
                    setHover({
                      code: s.code,
                      x: rect ? e.clientX - rect.left : 0,
                      y: rect ? e.clientY - rect.top : 0,
                    })
                  }}
                  onMouseLeave={() => setHover(null)}
                  onClick={() => onSelect(selectedCode === s.code ? null : s.code)}
                />
              )
            })}
          </g>
          {/* labels for high-risk states */}
          <g pointerEvents="none">
            {shapes.map((s) => {
              const risk = riskByCode.get(s.code)
              if (!risk || risk.riskScore < 60) return null
              return (
                <text
                  key={`t-${s.code}`}
                  x={s.cx}
                  y={s.cy}
                  textAnchor="middle"
                  className="fill-background font-mono"
                  style={{ fontSize: 9, fontWeight: 700 }}
                >
                  {s.code}
                </text>
              )
            })}
          </g>
        </svg>
      )}

      {hover && hovered && hoveredShape && (
        <div
          className="pointer-events-none absolute z-20 w-52 rounded-md border border-border bg-popover/95 p-3 text-popover-foreground shadow-xl backdrop-blur"
          style={{
            left: Math.min(hover.x + 14, WIDTH - 40),
            top: hover.y + 14,
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold">{hovered.name}</span>
            <span
              className="rounded px-1.5 py-0.5 font-mono text-[10px] font-bold text-background"
              style={{ background: riskFill(hovered.riskScore) }}
            >
              {riskLabel(hovered.riskScore)}
            </span>
          </div>
          <div className="mt-2 space-y-1 font-mono text-xs text-muted-foreground">
            <div className="flex justify-between">
              <span>Risk index</span>
              <span className="text-foreground">{hovered.riskScore.toFixed(1)}</span>
            </div>
            <div className="flex justify-between">
              <span>14d complaints</span>
              <span className="text-foreground">{formatNum(hovered.recentComplaints)}</span>
            </div>
            <div className="flex justify-between">
              <span>Forecast 7d</span>
              <span className="text-foreground">{formatNum(hovered.predicted)}</span>
            </div>
          </div>
          <div className="mt-2 truncate text-[11px] text-muted-foreground">
            Top vector: <span className="text-foreground">{hovered.topCategory}</span>
          </div>
        </div>
      )}
    </div>
  )
}
