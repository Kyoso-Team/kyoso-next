import type { H3Event } from "nitro/h3";
import { getTournament } from "~~/server/utils/handlers/public/tournament.handler";

import { defineProtectedEventHandler } from "../auth.handler";

type ProtectedTournamentHandler<D> = (
  event: H3Event,
  data: {
    session: SessionPayload;
    tournament: Awaited<ReturnType<typeof getTournament>>;
  },
) => Promise<D>;

export function defineProtectedTournamentHandler<D>(handler: ProtectedTournamentHandler<D>) {
  return defineProtectedEventHandler(async (event, { session }) => {
    const tournament = await getTournament(event);
    return await handler(event, { session, tournament });
  });
}
