import { and, eq, or, sql } from "drizzle-orm";
import { useLogger } from "evlog/nitro";
import { getRouterParam, HTTPError, type H3Event } from "nitro/h3";
import { db } from "~~/server/database/client";
import { tournamentAccess, tournaments } from "~~/server/database/schema";

import { defineProtectedEventHandler } from "./auth.handler";

type TournamentAccessEventHandler<D> = (
  event: H3Event,
  data: {
    sessionPayload: SessionPayload;
    tournament: Awaited<ReturnType<typeof validateTournamentAccess>>;
  },
) => Promise<D>;

export const validateTournamentAccess = async (session: SessionPayload, slug: string) => {
  const result = await db
    .select({
      tournament: {
        ...pick(tournaments, {
          id: true,
          slug: true,
          name: true,
          hostUserId: true,
        }),
      },
      hasAccess: sql<boolean>`exists(select 1
                        from ${tournaments}
                                 left join ${tournamentAccess} on ${tournamentAccess.tournamentId} = ${tournaments.id}
                        where ${and(eq(tournaments.slug, slug), or(eq(tournamentAccess.userId, Number(session.user.id)), eq(tournaments.hostUserId, Number(session.user.id))))})`,
    })
    .from(tournaments)
    .leftJoin(
      tournamentAccess,
      and(
        eq(tournamentAccess.tournamentId, tournaments.id),
        eq(tournamentAccess.userId, Number(session.user.id)),
      ),
    )
    .where(eq(tournaments.slug, slug))
    .then((result) => result[0]);

  if (!result) {
    throw new HTTPError({
      status: 404,
      message: "Tournament does not exist",
    });
  }

  if (!result.hasAccess) {
    throw new HTTPError({
      status: 403,
      message: "Forbidden",
    });
  }

  return result.tournament;
};

export function defineTournamentAccessHandler<D>(handler: TournamentAccessEventHandler<D>) {
  return defineProtectedEventHandler(async (event, { session }) => {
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

    const tournament = await validateTournamentAccess(session, tournamentSlug);
    return handler(event, { sessionPayload: session, tournament });
  });
}
