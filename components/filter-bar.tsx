"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useTransition } from "react"
import { Loader2, SlidersHorizontal } from "lucide-react"

function Select({
  label,
  name,
  value,
  options,
  onChange,
}: {
  label: string
  name: string
  value: string
  options: { value: string; label: string }[]
  onChange: (v: string) => void
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</span>
      <select
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 rounded-md border border-input bg-secondary/60 px-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-popover text-popover-foreground">
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}

export function FilterBar({
  categories,
  regions,
  category,
  region,
}: {
  categories: string[]
  regions: string[]
  category: string
  region: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [pending, startTransition] = useTransition()

  function update(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value === "all") params.delete(key)
    else params.set(key, value)
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`, { scroll: false })
    })
  }

  return (
    <div className="flex flex-wrap items-end gap-3 rounded-lg border border-border bg-card p-3">
      <div className="mr-1 flex items-center gap-2 self-center text-xs font-medium text-muted-foreground">
        <SlidersHorizontal className="size-4" />
        <span>Analysis filters</span>
      </div>
      <Select
        label="Crime vector"
        name="category"
        value={category}
        onChange={(v) => update("category", v)}
        options={[{ value: "all", label: "All vectors" }, ...categories.map((c) => ({ value: c, label: c }))]}
      />
      <Select
        label="Region"
        name="region"
        value={region}
        onChange={(v) => update("region", v)}
        options={[{ value: "all", label: "All regions" }, ...regions.map((r) => ({ value: r, label: r }))]}
      />
      {pending && (
        <span className="flex items-center gap-1.5 self-center text-xs text-muted-foreground">
          <Loader2 className="size-3.5 animate-spin" />
          Recomputing…
        </span>
      )}
    </div>
  )
}
