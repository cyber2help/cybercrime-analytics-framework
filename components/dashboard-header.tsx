import Image from "next/image"
import Link from "next/link"
import { Activity } from "lucide-react"

const navigation = [
  { label: "Overview", href: "#overview" },
  { label: "Risk map", href: "#risk-map" },
  { label: "Alerts", href: "#alert-center" },
  { label: "Forecasts", href: "#predictions" },
]

export function DashboardHeader({ jurisdictionCount }: { jurisdictionCount: number }) {
  const now = new Date().toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  })

  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3 lg:px-6">
        <Link href="#overview" className="group flex min-w-0 items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-300/15 to-sky-500/10 ring-1 ring-cyan-200/20 shadow-[0_0_24px_-10px_rgba(72,200,225,0.7)] transition group-hover:ring-cyan-200/40">
            <Image src="/prahari-mark.svg" alt="" width={42} height={42} priority />
          </span>
          <span className="min-w-0">
            <span className="flex items-center gap-2">
              <span className="text-[15px] font-bold tracking-[0.16em] text-foreground">PRAHARI</span>
              <span className="rounded border border-primary/20 bg-primary/[0.08] px-1.5 py-0.5 font-mono text-[9px] tracking-wide text-primary">
                I4C · MHA concept
              </span>
            </span>
            <span className="mt-0.5 block truncate text-[10px] tracking-wide text-muted-foreground">
              National Cyber Threat Intelligence
            </span>
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-3 sm:gap-5">
          <div className="hidden items-center gap-2 rounded-full border border-border/80 bg-card/70 px-2.5 py-1.5 sm:flex">
            <Activity className="size-3.5 text-primary" aria-hidden="true" />
            <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
              {jurisdictionCount} jurisdictions
            </span>
          </div>
          <div className="text-right">
            <div className="font-mono text-[10px] text-foreground sm:text-[11px]">{now} IST</div>
            <div className="mt-0.5 flex items-center justify-end gap-1.5 text-[9px] uppercase tracking-wider text-muted-foreground">
              <span className="size-1.5 rounded-full bg-amber-300" aria-hidden="true" />
              Demo dataset · Model v1
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
