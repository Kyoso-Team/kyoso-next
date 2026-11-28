import { useLogger } from "evlog/nitro";
import { HTTPError, defineHandler, getRouterParam, type H3Event } from "nitro/h3";
import { db } from "~~/server/database/client";

export async function getTournament(event: H3Event) {
  const log = useLogger(event);

  const tournamentSlug = getRouterParam(event, "slug");

  if (!tournamentSlug) {
    throw new HTTPError({
      status: 400,
      message: "URL param 'slug' not defined",
    });
  }

  log.set({
    tournament: { slug: tournamentSlug },
  });

  const tournament = await db.query.tournaments.findFirst({
    where: {
      slug: tournamentSlug,
    },
    with: {
      rounds: {
        columns: {
          id: true,
        },
        orderBy: {
          id: "desc",
        },
        limit: 1,
      },
    },
  });

  if (!tournament) {
    throw new HTTPError({
      status: 404,
      message: "Tournament not found",
    });
  }

  return {
    ...tournament,
    activeRound: tournament.rounds.length > 0 ? tournament.rounds[0]! : null,
  };
}

type TournamentHandler<D> = (
  event: H3Event,
  data: {
    tournament: Awaited<ReturnType<typeof getTournament>>;
  },
) => Promise<D>;

export function defineTournamentHandler<D>(handler: TournamentHandler<D>) {
  return defineHandler(async (event) => {
    return await handler(event, { tournament: await getTournament(event) });
  });
}
