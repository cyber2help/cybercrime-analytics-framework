import { pgTable, serial, integer, text, date, numeric, timestamp } from "drizzle-orm/pg-core"

export const states = pgTable("states", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  code: text("code").notNull(),
  region: text("region").notNull(),
  populationMillions: numeric("population_millions").notNull(),
})

export const complaints = pgTable("complaints", {
  id: serial("id").primaryKey(),
  stateId: integer("state_id").notNull(),
  category: text("category").notNull(),
  complaintDate: date("complaint_date").notNull(),
  amountInvolved: numeric("amount_involved").notNull(),
  amountLost: numeric("amount_lost").notNull(),
  victimAgeGroup: text("victim_age_group").notNull(),
  status: text("status").notNull(),
  city: text("city").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
})

export const riskPredictions = pgTable("risk_predictions", {
  id: serial("id").primaryKey(),
  stateId: integer("state_id").notNull(),
  category: text("category").notNull(),
  horizon: text("horizon").notNull(),
  riskScore: numeric("risk_score").notNull(),
  predictedComplaints: integer("predicted_complaints").notNull(),
  confidence: numeric("confidence").notNull(),
  trend: text("trend").notNull(),
  primaryDriver: text("primary_driver").notNull(),
  generatedAt: timestamp("generated_at", { withTimezone: true }).notNull().defaultNow(),
})

export const alerts = pgTable("alerts", {
  id: serial("id").primaryKey(),
  stateId: integer("state_id").notNull(),
  category: text("category").notNull(),
  severity: text("severity").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  recommendedAction: text("recommended_action").notNull(),
  status: text("status").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
})
