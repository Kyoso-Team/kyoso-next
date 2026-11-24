import { HTTPError } from "nitro/h3";
import * as v from "valibot";
import { db } from "~~/server/database/client";
import { tournamentMappool } from "~~/server/database/schema";
import { defineTournamentAccessHandler } from "~~/server/utils/handlers/tournament-access.handler";
import { mappoolCreateSchema } from "~~/shared/validation/tournament/mappools";

export default defineTournamentAccessHandler(async (event, { tournament }) => {
  const body = v.parse(mappoolCreateSchema, await event.req.json());

  const round = await db.query.tournamentRounds.findFirst({
    where: {
      id: body.roundId,
      tournamentId: tournament.id,
    },
  });

  if (!round) {
    throw new HTTPError({
      status: 404,
      message: "Round not found",
    });
  }

  const existingMappool = await db.query.tournamentMappool.findFirst({
    where: {
      roundId: round.id,
    },
    columns: {
      id: true,
    },
  });

  if (existingMappool) {
    throw new HTTPError({
      status: 409,
      message: "Mappool is already configured for this round",
    });
  }

  const [mappool] = await db
    .insert(tournamentMappool)
    .values({ roundId: round.id, mappoolSlots: body.mappoolSlots })
    .returning();

  return mappool;
});
