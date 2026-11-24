import { DrizzleError } from "drizzle-orm";
import { HTTPError } from "nitro/h3";
import * as v from "valibot";
import { db } from "~~/server/database/client";
import { tournamentRounds } from "~~/server/database/schema";
import { defineTournamentAccessHandler } from "~~/server/utils/handlers/tournament-access.handler";
import { tournamentRoundUpdateSchema } from "~~/shared/validation/tournament/rounds";

export default defineTournamentAccessHandler(async (event, { tournament }) => {
  const body = v.parse(tournamentRoundUpdateSchema, await event.req.json());

  await db
    .insert(tournamentRounds)
    .values({ ...body, tournamentId: tournament.id })
    .catch((e) => {
      if (e instanceof DrizzleError) {
        throw new HTTPError({
          status: 409,
          message: "Only one qualifiers round is allowed per tournament",
        });
      }
      throw e;
    });
});
