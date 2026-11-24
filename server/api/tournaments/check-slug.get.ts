import { eq } from "drizzle-orm";
import { getQuery } from "nitro/h3";
import * as v from "valibot";
import { db } from "~~/server/database/client";
import { tournaments } from "~~/server/database/schema";
import { pick } from "~~/server/utils/database";
import { defineProtectedEventHandler } from "~~/server/utils/handlers/auth.handler";

const schema = v.object({
  slug: v.string(),
});

export default defineProtectedEventHandler(async (event) => {
  const { slug } = v.parse(schema, getQuery(event));

  const result = await db
    .select(pick(tournaments, { id: true }))
    .from(tournaments)
    .where(eq(tournaments.slug, slug))
    .limit(1)
    .then((res) => res[0]);

  return result !== undefined;
});
