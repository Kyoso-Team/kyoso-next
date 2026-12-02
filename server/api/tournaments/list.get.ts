import { desc } from "drizzle-orm";
import { db } from "~~/server/database/client";
import { tournaments } from "~~/server/database/schema";
import { pick } from "~~/server/utils/database";
import { defineProtectedEventHandler } from "~~/server/utils/handlers/auth.handler";

export default defineProtectedEventHandler(async () => {
  const res = await db
    .select({
      ...pick(tournaments, {
        id: true,
        name: true,
        slug: true,
        banner: true,
        logo: true,
      }),
    })
    .from(tournaments)
    .orderBy(desc(tournaments.id));

  return res.map((t) => ({
    ...t,
    banner: t.banner ? getAssetUrl(t.banner.fileId) : null,
    logo: t.logo ? getAssetUrl(t.logo.fileId) : null,
  }));
});
