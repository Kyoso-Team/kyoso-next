import { db } from "~~/server/database/client";
import { defineTournamentAccessHandler } from "~~/server/utils/handlers/tournament-access.handler";

export default defineTournamentAccessHandler(async (_event, { tournament }) => {
  return db.query.staffInvites.findMany({
    columns: {
      id: true,
      roles: true,
      status: true,
    },
    with: {
      user: {
        columns: {
          osuId: true,
          countryCode: true,
          username: true,
        },
      },
    },
    where: {
      tournamentId: tournament.id,
    },
  });
});
