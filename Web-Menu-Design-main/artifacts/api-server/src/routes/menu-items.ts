import { Router } from "express";
import { eq, and, ilike, sql } from "drizzle-orm";
import { db, menuItemsTable, categoriesTable, activityLogTable } from "@workspace/db";
import {
  ListMenuItemsResponse,
  GetMenuItemResponse,
  UpdateMenuItemResponse,
  ListMenuItemsQueryParams,
  GetMenuItemParams,
  UpdateMenuItemParams,
  DeleteMenuItemParams,
  CreateMenuItemBody,
  UpdateMenuItemBody,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";

const router: ReturnType<typeof Router> = Router();

router.get("/menu-items", async (req, res): Promise<void> => {
  const qp = ListMenuItemsQueryParams.safeParse(req.query);
  if (!qp.success) {
    res.status(400).json({ error: qp.error.message });
    return;
  }
  const { categoryId, available, search } = qp.data;

  const conditions = [];
  if (categoryId !== undefined) conditions.push(eq(menuItemsTable.categoryId, categoryId));
  if (available !== undefined) conditions.push(eq(menuItemsTable.isAvailable, available));
  if (search) conditions.push(ilike(menuItemsTable.name, `%${search}%`));

  const items = await db
    .select({
      id: menuItemsTable.id,
      name: menuItemsTable.name,
      description: menuItemsTable.description,
      price: menuItemsTable.price,
      categoryId: menuItemsTable.categoryId,
      categoryName: categoriesTable.name,
      isAvailable: menuItemsTable.isAvailable,
      createdAt: menuItemsTable.createdAt,
      updatedAt: menuItemsTable.updatedAt,
    })
    .from(menuItemsTable)
    .leftJoin(categoriesTable, eq(menuItemsTable.categoryId, categoriesTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(menuItemsTable.categoryId, menuItemsTable.id);

  res.json(ListMenuItemsResponse.parse(items));
});

router.post("/menu-items", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateMenuItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.insert(menuItemsTable).values(parsed.data).returning();
  const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, item.categoryId));
  await db.insert(activityLogTable).values({
    action: "created",
    entityType: "menu_item",
    entityName: item.name,
  });
  res.status(201).json(GetMenuItemResponse.parse({ ...item, categoryName: cat?.name ?? null }));
});

router.get("/menu-items/:id", async (req, res): Promise<void> => {
  const params = GetMenuItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [item] = await db
    .select({
      id: menuItemsTable.id,
      name: menuItemsTable.name,
      description: menuItemsTable.description,
      price: menuItemsTable.price,
      categoryId: menuItemsTable.categoryId,
      categoryName: categoriesTable.name,
      isAvailable: menuItemsTable.isAvailable,
      createdAt: menuItemsTable.createdAt,
      updatedAt: menuItemsTable.updatedAt,
    })
    .from(menuItemsTable)
    .leftJoin(categoriesTable, eq(menuItemsTable.categoryId, categoriesTable.id))
    .where(eq(menuItemsTable.id, params.data.id));

  if (!item) {
    res.status(404).json({ error: "Menu item not found" });
    return;
  }
  res.json(GetMenuItemResponse.parse(item));
});

router.patch("/menu-items/:id", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateMenuItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateMenuItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db
    .update(menuItemsTable)
    .set(parsed.data)
    .where(eq(menuItemsTable.id, params.data.id))
    .returning();
  if (!item) {
    res.status(404).json({ error: "Menu item not found" });
    return;
  }
  const [cat] = await db.select().from(categoriesTable).where(eq(categoriesTable.id, item.categoryId));
  await db.insert(activityLogTable).values({
    action: "updated",
    entityType: "menu_item",
    entityName: item.name,
  });
  res.json(UpdateMenuItemResponse.parse({ ...item, categoryName: cat?.name ?? null }));
});

router.delete("/menu-items/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeleteMenuItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [item] = await db
    .delete(menuItemsTable)
    .where(eq(menuItemsTable.id, params.data.id))
    .returning();
  if (!item) {
    res.status(404).json({ error: "Menu item not found" });
    return;
  }
  await db.insert(activityLogTable).values({
    action: "deleted",
    entityType: "menu_item",
    entityName: item.name,
  });
  res.sendStatus(204);
});

export default router;
