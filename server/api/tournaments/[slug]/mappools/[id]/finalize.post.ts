import { eq } from "drizzle-orm";
import { HTTPError, getValidatedRouterParams } from "nitro/h3";
import * as v from "valibot";
import { db } from "~~/server/database/client";
import { tournamentMappool } from "~~/server/database/schema";
import { mappoolService } from "~~/server/services/mappools";
import { defineTournamentAccessHandler } from "~~/server/utils/handlers/tournament-access.handler";

export default defineTournamentAccessHandler(async (event) => {
  const { id } = await getValidatedRouterParams(event, (params) =>
    v.parse(v.object({ id: v.pipe(v.string(), v.toNumber()) }), params),
  );

  const mappoolResult = await mappoolService.ensureMappool(id);

  if (mappoolResult.isErr()) {
    throw new HTTPError({
      status: mappoolResult.error.status,
      message: mappoolResult.error.message,
    });
  }

  const mappool = mappoolResult.value;

  const [updatedMappool] = await db
    .update(tournamentMappool)
    .set({ finalizedAt: new Date() })
    .where(eq(tournamentMappool.id, mappool.id))
    .returning({
      id: tournamentMappool.id,
    });

  return updatedMappool;
});
