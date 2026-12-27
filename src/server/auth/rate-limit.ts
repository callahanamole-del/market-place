import "server-only";
import { db } from "@/server/db/client";

export async function enforceRateLimit(key: string, limit: number, windowMs: number) {
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowMs);
  await db.$transaction(async (tx) => {
    const current = await tx.rateLimit.findUnique({ where: { key } });
    if (!current || current.resetAt <= now) {
      await tx.rateLimit.upsert({
        where: { key }, create: { key, count: 1, resetAt },
        update: { count: 1, resetAt }
      });
      return;
    }
    if (current.count >= limit) throw new Error("RATE_LIMITED");
    await tx.rateLimit.update({ where: { key }, data: { count: { increment: 1 } } });
  });
}
