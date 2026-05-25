import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, categoriesTable, activityLogTable } from "@workspace/db";
import {
  ListCategoriesResponse,
  GetCategoryResponse,
  UpdateCategoryResponse,
  GetCategoryParams,
  UpdateCategoryParams,
  DeleteCategoryParams,
  CreateCategoryBody,
  UpdateCategoryBody,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";

const router: ReturnType<typeof Router> = Router();

router.get("/categories", async (_req, res): Promise<void> => {
  const categories = await db.select().from(categoriesTable).orderBy(categoriesTable.id);
  res.json(ListCategoriesResponse.parse(categories));
});

router.post("/categories", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateCategoryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [category] = await db.insert(categoriesTable).values(parsed.data).returning();
  await db.insert(activityLogTable).values({
    action: "created",
    entityType: "category",
    entityName: category.name,
  });
  res.status(201).json(GetCategoryResponse.parse(category));
});

router.get("/categories/:id", async (req, res): Promise<void> => {
  const params = GetCategoryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [category] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, params.data.id));
  if (!category) {
    res.status(404).json({ error: "Category not found" });
    return;
  }
  res.json(GetCategoryResponse.parse(category));
});

router.patch("/categories/:id", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateCategoryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateCategoryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [category] = await db
    .update(categoriesTable)
    .set(parsed.data)
    .where(eq(categoriesTable.id, params.data.id))
    .returning();
  if (!category) {
    res.status(404).json({ error: "Category not found" });
    return;
  }
  await db.insert(activityLogTable).values({
    action: "updated",
    entityType: "category",
    entityName: category.name,
  });
  res.json(UpdateCategoryResponse.parse(category));
});

router.delete("/categories/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeleteCategoryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [category] = await db
    .delete(categoriesTable)
    .where(eq(categoriesTable.id, params.data.id))
    .returning();
  if (!category) {
    res.status(404).json({ error: "Category not found" });
    return;
  }
  await db.insert(activityLogTable).values({
    action: "deleted",
    entityType: "category",
    entityName: category.name,
  });
  res.sendStatus(204);
});

export default router;
