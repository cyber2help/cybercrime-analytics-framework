import { DashboardHeader } from "@/components/dashboard-header"
import { FilterBar } from "@/components/filter-bar"
import { StatCards } from "@/components/stat-cards"
import { RiskMapSection } from "@/components/risk-map-section"
import { AlertFeed } from "@/components/alert-feed"
import { TrendChart } from "@/components/trend-chart"
import { CategoryPanel } from "@/components/category-panel"
import { PredictionsTable } from "@/components/predictions-table"
import {
  getNationalStats,
  getStateRisk,
  getCategoryBreakdown,
  getTrendSeries,
  getTopPredictions,
  getAlerts,
  getCategories,
  getRegions,
  type Filters,
} from "@/lib/queries"

export const dynamic = "force-dynamic"

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; region?: string }>
}) {
  const sp = await searchParams
  const filters: Filters = { category: sp.category ?? "all", region: sp.region ?? "all" }

  const [stats, states, categories, trend, predictions, alerts, categoryList, regionList] =
    await Promise.all([
      getNationalStats(filters),
      getStateRisk(filters),
      getCategoryBreakdown(filters),
      getTrendSeries(filters),
      getTopPredictions(filters, 12),
      getAlerts(filters, 40),
      getCategories(),
      getRegions(),
    ])

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader jurisdictionCount={states.length} />

      <main id="overview" className="mx-auto max-w-[1600px] space-y-4 px-4 py-5 lg:px-6">
        <div className="flex flex-col justify-between gap-3 border-b border-border/70 pb-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-primary">
              National threat intelligence
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              Command overview
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Monitor cybercrime signals, jurisdiction risk and emerging patterns.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-amber-300/20 bg-amber-300/[0.07] px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-wider text-amber-200">
            <span className="size-1.5 rounded-full bg-amber-300" aria-hidden="true" />
            Demonstration data
          </span>
        </div>

        <FilterBar
          categories={categoryList}
          regions={regionList}
          category={filters.category ?? "all"}
          region={filters.region ?? "all"}
        />

        <StatCards stats={stats} />

        <div className="grid gap-4 xl:grid-cols-[1fr_380px]">
          <div className="space-y-4">
            <div id="risk-map" className="scroll-mt-24">
              <RiskMapSection states={states} />
            </div>

            <div id="complaint-trends" className="scroll-mt-24 rounded-lg border border-border bg-card p-4">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-foreground">Complaint Volume Trend</h2>
                  <p className="text-xs text-muted-foreground">Daily national complaints · 60-day window</p>
                </div>
              </div>
              <TrendChart data={trend} />
            </div>
          </div>

          <div id="alert-center" className="scroll-mt-24 xl:h-full">
            <AlertFeed alerts={alerts} />
          </div>
        </div>

        <div id="predictions" className="min-w-0 scroll-mt-24 grid gap-4 lg:grid-cols-[1fr_1.4fr]">
          <CategoryPanel categories={categories} />
          <PredictionsTable predictions={predictions} />
        </div>

        <footer className="border-t border-border pt-4 pb-8 text-center text-[11px] text-muted-foreground">
          <p>
            PRAHARI prototype · Predictive analytics for the Indian Cyber Crime Coordination Centre (I4C).
            Data shown is synthetic and for demonstration only.
          </p>
        </footer>
      </main>
    </div>
  )
}
