import { Router } from "express";
import { eq, sql } from "drizzle-orm";
import { db, menuItemsTable, categoriesTable, activityLogTable } from "@workspace/db";
import { GetDashboardStatsResponse, GetDashboardActivityResponse } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";

const router: ReturnType<typeof Router> = Router();

router.get("/dashboard/stats", requireAuth, async (_req, res): Promise<void> => {
  const [totals] = await db
    .select({
      totalItems: sql<number>`count(*)::int`,
      activeItems: sql<number>`count(*) filter (where ${menuItemsTable.isAvailable} = true)::int`,
      inactiveItems: sql<number>`count(*) filter (where ${menuItemsTable.isAvailable} = false)::int`,
    })
    .from(menuItemsTable);

  const [catCount] = await db
    .select({ totalCategories: sql<number>`count(*)::int` })
    .from(categoriesTable);

  res.json(
    GetDashboardStatsResponse.parse({
      totalItems: totals?.totalItems ?? 0,
      totalCategories: catCount?.totalCategories ?? 0,
      activeItems: totals?.activeItems ?? 0,
      inactiveItems: totals?.inactiveItems ?? 0,
    })
  );
});

router.get("/dashboard/activity", requireAuth, async (_req, res): Promise<void> => {
  const activity = await db
    .select()
    .from(activityLogTable)
    .orderBy(sql`${activityLogTable.timestamp} desc`)
    .limit(20);

  res.json(GetDashboardActivityResponse.parse(activity));
});

export default router;
