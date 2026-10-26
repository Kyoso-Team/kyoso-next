import * as v from "valibot";
import { db } from "~~/server/database/client";

const queryParamsSchema = v.partial(
  v.object({
    roundId: v.pipe(v.string(), v.toNumber()),
  }),
);

export default defineProtectedTournamentHandler(async (event, { tournament }) => {
  const queryParams = await getValidatedQuery(event, (query) => v.parse(queryParamsSchema, query));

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
