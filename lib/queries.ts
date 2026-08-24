import "server-only"
import { db } from "@/lib/db"
import { sql } from "drizzle-orm"

export type Filters = {
  category?: string
  region?: string
}

function catCond(category?: string) {
  return category && category !== "all" ? sql`AND c.category = ${category}` : sql``
}
function regionCond(region?: string) {
  return region && region !== "all" ? sql`AND s.region = ${region}` : sql``
}

export type NationalStats = {
  totalComplaints: number
  recentComplaints: number
  priorComplaints: number
  momentum: number
  totalLoss: number
  recentLoss: number
  activeAlerts: number
  avgRisk: number
  highRiskStates: number
}

export async function getNationalStats(filters: Filters = {}): Promise<NationalStats> {
  const { rows } = await db.execute(sql`
    SELECT
      count(*) AS total,
      count(*) FILTER (WHERE c.complaint_date >= current_date - 13) AS recent,
      count(*) FILTER (WHERE c.complaint_date >= current_date - 27 AND c.complaint_date < current_date - 13) AS prior,
      COALESCE(sum(c.amount_lost), 0) AS total_loss,
      COALESCE(sum(c.amount_lost) FILTER (WHERE c.complaint_date >= current_date - 13), 0) AS recent_loss
    FROM complaints c
    JOIN states s ON s.id = c.state_id
    WHERE 1 = 1 ${catCond(filters.category)} ${regionCond(filters.region)}
  `)
  const r = rows[0] as Record<string, string>

  const { rows: alertRows } = await db.execute(sql`
    SELECT count(*) AS n FROM alerts a
    JOIN states s ON s.id = a.state_id
    WHERE a.status = 'active' ${catCond2(filters.category, "a")} ${regionCond(filters.region)}
  `)

  const { rows: riskRows } = await db.execute(sql`
    SELECT COALESCE(round(avg(rp.risk_score), 1), 0) AS avg_risk,
           count(DISTINCT rp.state_id) FILTER (WHERE rp.risk_score >= 60) AS high_states
    FROM risk_predictions rp
    JOIN states s ON s.id = rp.state_id
    WHERE 1 = 1 ${catCond2(filters.category, "rp")} ${regionCond(filters.region)}
  `)

  const recent = Number(r.recent)
  const prior = Number(r.prior)
  return {
    totalComplaints: Number(r.total),
    recentComplaints: recent,
    priorComplaints: prior,
    momentum: prior > 0 ? recent / prior : recent > 0 ? 2 : 1,
    totalLoss: Number(r.total_loss),
    recentLoss: Number(r.recent_loss),
    activeAlerts: Number((alertRows[0] as Record<string, string>).n),
    avgRisk: Number((riskRows[0] as Record<string, string>).avg_risk),
    highRiskStates: Number((riskRows[0] as Record<string, string>).high_states),
  }
}

// helper for tables aliased differently than "c"
function catCond2(category: string | undefined, alias: string) {
  return category && category !== "all" ? sql`AND ${sql.raw(alias)}.category = ${category}` : sql``
}

export type StateRisk = {
  stateId: number
  name: string
  code: string
  region: string
  totalComplaints: number
  recentComplaints: number
  riskScore: number
  predicted: number
  topCategory: string
  trend: string
}

export async function getStateRisk(filters: Filters = {}): Promise<StateRisk[]> {
  const { rows } = await db.execute(sql`
    WITH agg AS (
      SELECT
        s.id, s.name, s.code, s.region,
        count(c.*) AS total,
        count(c.*) FILTER (WHERE c.complaint_date >= current_date - 13) AS recent
      FROM states s
      LEFT JOIN complaints c ON c.state_id = s.id ${catCondJoin(filters.category)}
      WHERE 1 = 1 ${regionCond(filters.region)}
      GROUP BY s.id, s.name, s.code, s.region
    ),
    risk AS (
      SELECT rp.state_id,
             round(max(rp.risk_score), 1) AS risk_score,
             sum(rp.predicted_complaints) AS predicted
      FROM risk_predictions rp
      WHERE 1 = 1 ${catCond2(filters.category, "rp")}
      GROUP BY rp.state_id
    ),
    topcat AS (
      SELECT DISTINCT ON (c.state_id) c.state_id, c.category
      FROM complaints c
      WHERE c.complaint_date >= current_date - 13 ${catCond(filters.category)}
      GROUP BY c.state_id, c.category
      ORDER BY c.state_id, count(*) DESC
    ),
    trend AS (
      SELECT rp.state_id,
        mode() WITHIN GROUP (ORDER BY rp.trend) AS trend
      FROM risk_predictions rp
      WHERE 1 = 1 ${catCond2(filters.category, "rp")}
      GROUP BY rp.state_id
    )
    SELECT agg.id, agg.name, agg.code, agg.region, agg.total, agg.recent,
           COALESCE(risk.risk_score, 0) AS risk_score,
           COALESCE(risk.predicted, 0) AS predicted,
           COALESCE(topcat.category, '—') AS top_category,
           COALESCE(trend.trend, 'stable') AS trend
    FROM agg
    LEFT JOIN risk ON risk.state_id = agg.id
    LEFT JOIN topcat ON topcat.state_id = agg.id
    LEFT JOIN trend ON trend.state_id = agg.id
    ORDER BY risk_score DESC
  `)
  return (rows as Record<string, string>[]).map((r) => ({
    stateId: Number(r.id),
    name: r.name,
    code: r.code,
    region: r.region,
    totalComplaints: Number(r.total),
    recentComplaints: Number(r.recent),
    riskScore: Number(r.risk_score),
    predicted: Number(r.predicted),
    topCategory: r.top_category,
    trend: r.trend,
  }))
}

function catCondJoin(category?: string) {
  return category && category !== "all" ? sql`AND c.category = ${category}` : sql``
}

export type CategoryStat = {
  category: string
  total: number
  recent: number
  loss: number
  avgRisk: number
  trend: string
}

export async function getCategoryBreakdown(filters: Filters = {}): Promise<CategoryStat[]> {
  const { rows } = await db.execute(sql`
    WITH c1 AS (
      SELECT c.category,
        count(*) AS total,
        count(*) FILTER (WHERE c.complaint_date >= current_date - 13) AS recent,
        COALESCE(sum(c.amount_lost) FILTER (WHERE c.complaint_date >= current_date - 13), 0) AS loss
      FROM complaints c
      JOIN states s ON s.id = c.state_id
      WHERE 1 = 1 ${regionCond(filters.region)}
      GROUP BY c.category
    ),
    r1 AS (
      SELECT rp.category,
        round(avg(rp.risk_score), 1) AS avg_risk,
        mode() WITHIN GROUP (ORDER BY rp.trend) AS trend
      FROM risk_predictions rp
      JOIN states s ON s.id = rp.state_id
      WHERE 1 = 1 ${regionCond(filters.region)}
      GROUP BY rp.category
    )
    SELECT c1.category, c1.total, c1.recent, c1.loss,
           COALESCE(r1.avg_risk, 0) AS avg_risk,
           COALESCE(r1.trend, 'stable') AS trend
    FROM c1 LEFT JOIN r1 ON r1.category = c1.category
    ORDER BY c1.recent DESC
  `)
  return (rows as Record<string, string>[]).map((r) => ({
    category: r.category,
    total: Number(r.total),
    recent: Number(r.recent),
    loss: Number(r.loss),
    avgRisk: Number(r.avg_risk),
    trend: r.trend,
  }))
}

export type TrendPoint = { day: string; count: number; loss: number }

export async function getTrendSeries(filters: Filters = {}): Promise<TrendPoint[]> {
  const { rows } = await db.execute(sql`
    SELECT to_char(c.complaint_date, 'YYYY-MM-DD') AS day,
           count(*) AS count,
           COALESCE(sum(c.amount_lost), 0) AS loss
    FROM complaints c
    JOIN states s ON s.id = c.state_id
    WHERE c.complaint_date >= current_date - 59 ${catCond(filters.category)} ${regionCond(filters.region)}
    GROUP BY c.complaint_date
    ORDER BY c.complaint_date
  `)
  return (rows as Record<string, string>[]).map((r) => ({
    day: r.day,
    count: Number(r.count),
    loss: Number(r.loss),
  }))
}

export type Prediction = {
  id: number
  stateName: string
  code: string
  category: string
  riskScore: number
  predicted: number
  confidence: number
  trend: string
  primaryDriver: string
}

export async function getTopPredictions(filters: Filters = {}, limit = 12): Promise<Prediction[]> {
  const { rows } = await db.execute(sql`
    SELECT rp.id, s.name AS state_name, s.code, rp.category, rp.risk_score, rp.predicted_complaints,
           rp.confidence, rp.trend, rp.primary_driver
    FROM risk_predictions rp
    JOIN states s ON s.id = rp.state_id
    WHERE 1 = 1 ${catCond2(filters.category, "rp")} ${regionCond(filters.region)}
    ORDER BY rp.risk_score DESC
    LIMIT ${limit}
  `)
  return (rows as Record<string, string>[]).map((r) => ({
    id: Number(r.id),
    stateName: r.state_name,
    code: r.code,
    category: r.category,
    riskScore: Number(r.risk_score),
    predicted: Number(r.predicted_complaints),
    confidence: Number(r.confidence),
    trend: r.trend,
    primaryDriver: r.primary_driver,
  }))
}

export type AlertRow = {
  id: number
  stateName: string
  code: string
  category: string
  severity: string
  title: string
  description: string
  recommendedAction: string
  status: string
  createdAt: string
}

export async function getAlerts(filters: Filters = {}, limit = 30): Promise<AlertRow[]> {
  const { rows } = await db.execute(sql`
    SELECT a.id, s.name AS state_name, s.code, a.category, a.severity, a.title, a.description,
           a.recommended_action, a.status, to_char(a.created_at, 'YYYY-MM-DD"T"HH24:MI:SSZ') AS created_at
    FROM alerts a
    JOIN states s ON s.id = a.state_id
    WHERE 1 = 1 ${catCond2(filters.category, "a")} ${regionCond(filters.region)}
    ORDER BY
      CASE a.severity WHEN 'critical' THEN 0 WHEN 'high' THEN 1 WHEN 'moderate' THEN 2 ELSE 3 END,
      a.created_at DESC
    LIMIT ${limit}
  `)
  return (rows as Record<string, string>[]).map((r) => ({
    id: Number(r.id),
    stateName: r.state_name,
    code: r.code,
    category: r.category,
    severity: r.severity,
    title: r.title,
    description: r.description,
    recommendedAction: r.recommended_action,
    status: r.status,
    createdAt: r.created_at,
  }))
}

export async function getCategories(): Promise<string[]> {
  const { rows } = await db.execute(sql`SELECT DISTINCT category FROM complaints ORDER BY category`)
  return (rows as Record<string, string>[]).map((r) => r.category)
}

export async function getRegions(): Promise<string[]> {
  const { rows } = await db.execute(sql`SELECT DISTINCT region FROM states ORDER BY region`)
  return (rows as Record<string, string>[]).map((r) => r.region)
}
