import { Router } from "express";
import bcrypt from "bcryptjs";
import { db, adminsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { AdminLoginBody } from "@workspace/api-zod";
import { requireAuth, signToken, AuthPayload } from "../middlewares/auth";
import { logger } from "../lib/logger";
import type { Request } from "express";

const router: ReturnType<typeof Router> = Router();

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = AdminLoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { username, password } = parsed.data;
  const [admin] = await db.select().from(adminsTable).where(eq(adminsTable.username, username));
  if (!admin) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }
  const valid = await bcrypt.compare(password, admin.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }
  const token = signToken({ adminId: admin.id, username: admin.username });
  req.log.info({ adminId: admin.id }, "Admin logged in");
  res.json({ token, admin: { id: admin.id, username: admin.username } });
});

router.post("/auth/logout", (_req, res): void => {
  res.sendStatus(204);
});

router.get("/auth/me", requireAuth, async (req, res): Promise<void> => {
  const admin = (req as Request & { admin: AuthPayload }).admin;
  res.json({ id: admin.adminId, username: admin.username });
});

export default router;
