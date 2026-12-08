import { db } from "~~/server/database/client";
import { defineTournamentAccessHandler } from "~~/server/utils/handlers/tournament-access.handler";

export default defineTournamentAccessHandler(async (_event, { tournament }) => {
  return db.query.staffInvites.findMany({
    where: {
      tournamentId: tournament.id,
    },
  });
});
