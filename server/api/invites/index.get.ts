import { db } from "~~/server/database/client";
import { defineProtectedEventHandler } from "~~/server/utils/handlers/auth.handler";
import { getAssetUrl } from "~~/server/utils/s3";

export default defineProtectedEventHandler(async (_event, { session }) => {
  const invites = await db.query.staffInvites.findMany({
    columns: {
      id: true,
      roles: true,
      status: true,
    },
    with: {
      tournament: {
        columns: {
          name: true,
          logo: true,
        },
      },
      sentByUser: {
        columns: {
          osuId: true,
          countryCode: true,
          username: true,
        },
      },
    },
    where: {
      sentToUserId: Number(session.user.id),
    },
  });

  return invites.map((invite) => ({
    ...invite,
    tournament: {
      ...invite.tournament,
      logo: invite.tournament.logo ? getAssetUrl(invite.tournament.logo.fileId) : null,
    },
  }));
});
