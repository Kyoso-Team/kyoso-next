import { getQuery } from "nitro/h3";
import * as v from "valibot";
import { db } from "~~/server/database/client";
import { defineProtectedTournamentHandler } from "~~/server/utils/handlers/protected/tournament.handler";

const queryParamsSchema = v.partial(
  v.object({
    roundId: v.pipe(v.string(), v.toNumber()),
  }),
);

export default defineProtectedTournamentHandler(async (event, { tournament }) => {
  const queryParams = v.parse(queryParamsSchema, getQuery(event));

  if (!queryParams.roundId && !tournament.activeRound) {
    return { mappool: null, entries: [] };
  }

  const mappool = await db.query.tournamentMappool.findFirst({
    where: {
      roundId: queryParams.roundId ?? tournament.activeRound!.id,
    },
  });

  if (!mappool) {
    return { mappool: null, entries: [] };
  }

  const entries = await db.query.tournamentMappoolEntry.findMany({
    where: {
      tournamentMappoolId: mappool.id,
    },
    with: {
      beatmap: true,
      submittedByUser: {
        columns: {
          osuId: true,
          username: true,
        },
      },
    },
    orderBy: {
      id: "asc",
    },
  });

  return { mappool, entries };
});
