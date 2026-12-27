import { HTTPError, readValidatedBody } from "nitro/h3";
import * as v from "valibot";
import { db } from "~~/server/database/client";
import { staffInvites } from "~~/server/database/schema";
import { defineTournamentAccessHandler } from "~~/server/utils/handlers/tournament-access.handler";
import { inviteCreateSchema } from "~~/shared/validation/tournament/invites";

export default defineTournamentAccessHandler(async (event, { sessionPayload, tournament }) => {
  const body = await readValidatedBody(event, (body) => v.parse(inviteCreateSchema, body));

  const inviteBody = {
    ...body,
    tournamentId: tournament.id,
    sentByUserId: Number(sessionPayload.user.id),
  };

  if (inviteBody.sentByUserId === inviteBody.sentToUserId) {
    throw new HTTPError("Cannot send an invite to yourself", {
      status: 400,
    });
  }

  return db.insert(staffInvites).values(inviteBody);
});
