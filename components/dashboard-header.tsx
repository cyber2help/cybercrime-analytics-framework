import { ShieldCheck } from "lucide-react"

export function DashboardHeader() {
  const now = new Date().toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  })

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-6">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-md bg-primary/15 ring-1 ring-primary/30">
            <ShieldCheck className="size-5 text-primary" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-semibold tracking-tight text-foreground">PRAHARI</h1>
              <span className="rounded border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                I4C · MHA
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Predictive Cybercrime Risk &amp; Early-Warning Console
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-2 sm:flex">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[var(--risk-1)] opacity-70" />
              <span className="relative inline-flex size-2 rounded-full bg-[var(--risk-1)]" />
            </span>
            <span className="text-xs text-muted-foreground">Live feed</span>
          </div>
          <div className="text-right">
            <div className="font-mono text-[11px] text-foreground">{now} IST</div>
            <div className="text-[10px] text-muted-foreground">Model: momentum-forecast v1</div>
          </div>
        </div>
      </div>
    </header>
  )
}
