import * as v from "valibot";
import { db } from "~~/server/database/client";
import { tournamentMappool } from "~~/server/database/schema";
import { mappoolCreateSchema } from "~~/shared/validation/tournament/mappools";

export default defineTournamentAccessHandler(async (event, { tournament }) => {
  const body = await readValidatedBody(event, (input) => v.parse(mappoolCreateSchema, input));

  const round = await db.query.tournamentRounds.findFirst({
    where: {
      id: body.roundId,
      tournamentId: tournament.id,
    },
  });

  if (!round) {
    throw createError({
      statusCode: 404,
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
    throw createError({
      statusCode: 409,
      message: "Mappool is already configured for this round",
    });
  }

  const [mappool] = await db
    .insert(tournamentMappool)
    .values({ roundId: round.id, mappoolSlots: body.mappoolSlots })
    .returning();

  return mappool;
});
