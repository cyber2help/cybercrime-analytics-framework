"use server"

import { db } from "@/lib/db"
import { alerts } from "@/lib/db/schema"
import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"

export async function setAlertStatus(id: number, status: "active" | "acknowledged" | "resolved") {
  await db.update(alerts).set({ status }).where(eq(alerts.id, id))
  revalidatePath("/")
}
