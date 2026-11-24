import { and, eq } from "drizzle-orm";
import { getValidatedRouterParams, HTTPError } from "nitro/h3";
import * as v from "valibot";
import { db } from "~~/server/database/client";
import { tournamentRounds } from "~~/server/database/schema";
import { defineTournamentAccessHandler } from "~~/server/utils/handlers/tournament-access.handler";
import { tournamentRoundUpdateSchema } from "~~/shared/validation/tournament/rounds";

export default defineTournamentAccessHandler(async (event, { tournament }) => {
  const { id: roundId } = await getValidatedRouterParams(
    event,
    v.object({
      id: v.pipe(v.string(), v.toNumber()),
    }),
  );

  const body = v.parse(tournamentRoundUpdateSchema, await event.req.json());

  try {
    const result = await db
      .update(tournamentRounds)
      .set({
        name: body.name,
        config: body.config,
      })
      .where(
        and(eq(tournamentRounds.id, roundId), eq(tournamentRounds.tournamentId, tournament.id)),
      )
      .returning({ id: tournamentRounds.id });

    if (result.length === 0) {
      throw new HTTPError({ status: 404, message: "Round not found" });
    }
  } catch (error) {
    if ((error as { code?: string }).code === "23505") {
      throw new HTTPError({
        status: 409,
        message: "Only one qualifiers round is allowed per tournament",
      });
    }
    throw error;
  }
});
