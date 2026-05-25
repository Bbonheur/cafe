import bcrypt from "bcryptjs";
import { db, adminsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { logger } from "./logger";

const DEFAULT_USERNAME = process.env["ADMIN_USERNAME"] ?? "admin";
const DEFAULT_PASSWORD = process.env["ADMIN_PASSWORD"] ?? "admin123";

export async function ensureDefaultAdmin(): Promise<void> {
  try {
    const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 10);
    const [existing] = await db
      .select()
      .from(adminsTable)
      .where(eq(adminsTable.username, DEFAULT_USERNAME));

    if (!existing) {
      await db.insert(adminsTable).values({
        username: DEFAULT_USERNAME,
        passwordHash,
      });
      logger.info({ username: DEFAULT_USERNAME }, "Default admin created");
    } else {
      const valid = await bcrypt.compare(DEFAULT_PASSWORD, existing.passwordHash);
      if (!valid) {
        await db
          .update(adminsTable)
          .set({ passwordHash })
          .where(eq(adminsTable.id, existing.id));
        logger.info({ username: DEFAULT_USERNAME }, "Default admin password reset");
      }
    }
  } catch (err) {
    logger.error({ err }, "Failed to ensure default admin");
  }
}
