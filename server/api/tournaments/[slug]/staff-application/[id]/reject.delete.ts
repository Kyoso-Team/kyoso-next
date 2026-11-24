import { eq } from "drizzle-orm";
import { getValidatedRouterParams } from "nitro/h3";
import * as v from "valibot";
import { db } from "~~/server/database/client";
import { tournamentStaffApplications } from "~~/server/database/schema";
import { defineTournamentAccessHandler } from "~~/server/utils/handlers/tournament-access.handler";

export default defineTournamentAccessHandler(async (event) => {
  const { id: staffApplicationId } = await getValidatedRouterParams(
    event,
    v.object({
      id: v.pipe(v.string(), v.toNumber()),
    }),
  );

  await db
    .delete(tournamentStaffApplications)
    .where(eq(tournamentStaffApplications.id, staffApplicationId));
});
