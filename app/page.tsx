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
      <DashboardHeader />

      <main className="mx-auto max-w-[1600px] space-y-4 px-4 py-4 lg:px-6">
        <FilterBar
          categories={categoryList}
          regions={regionList}
          category={filters.category ?? "all"}
          region={filters.region ?? "all"}
        />

        <StatCards stats={stats} />

        <div className="grid gap-4 xl:grid-cols-[1fr_380px]">
          <div className="space-y-4">
            <RiskMapSection states={states} />

            <div className="rounded-lg border border-border bg-card p-4">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-foreground">Complaint Volume Trend</h2>
                  <p className="text-xs text-muted-foreground">Daily national complaints · 60-day window</p>
                </div>
              </div>
              <TrendChart data={trend} />
            </div>
          </div>

          <div className="xl:h-full">
            <AlertFeed alerts={alerts} />
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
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
