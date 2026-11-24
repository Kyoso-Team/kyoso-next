import { HTTPError } from "nitro/h3";
import { db } from "~~/server/database/client";
import { defineTournamentHandler } from "~~/server/utils/handlers/public/tournament.handler";
import { getAssetUrl } from "~~/server/utils/s3";
import { omit } from "~~/shared/utils/misc";

export default defineTournamentHandler(async (_event, { tournament }) => {
  const result = await db.query.tournaments.findFirst({
    where: {
      id: tournament.id,
    },
    columns: {
      rules: false,
      createdAt: false,
      updatedAt: false,
      deletedAt: false,
    },
    with: {
      tournamentDates: {
        columns: {
          id: true,
          label: true,
          startDate: true,
          endDate: true,
          type: true,
        },
        orderBy: {
          startDate: "asc",
        },
      },
    },
  });

  if (!result) {
    // this will never throw since we check for existence inside handler
    throw new HTTPError({ status: 404, message: "Tournament not found" });
  }

  const dates = {
    dates: result.tournamentDates.map((date) => ({
      ...date,
      start: date.startDate.toISOString().split("T")[0],
      end: date.endDate.toISOString().split("T")[0],
    })),
    playerRegs: {
      start: result.playerRegistrationStart,
      end: result.playerRegistrationEnd,
    },
    staffRegs: {
      start: result.staffRegistrationStart,
      end: result.staffRegistrationEnd,
    },
  };

  const rest = omit(result, [
    "playerRegistrationStart",
    "playerRegistrationEnd",
    "staffRegistrationStart",
    "staffRegistrationEnd",
  ]);

  return {
    ...rest,
    logo: result!.logo ? getAssetUrl(result!.logo.fileId) : null,
    banner: result!.banner ? getAssetUrl(result!.banner.fileId) : null,
    tournamentDates: dates,
  };
});
