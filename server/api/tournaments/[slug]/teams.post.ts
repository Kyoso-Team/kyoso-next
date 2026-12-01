import { HTTPError } from "nitro/h3";
import * as v from "valibot";
import { db } from "~~/server/database/client";
import { tournamentParticipants } from "~~/server/database/schema";
import { tournamentTeams } from "~~/server/database/schema";
import { defineProtectedTournamentHandler } from "~~/server/utils/handlers/protected/tournament.handler";
import { ensureUsers } from "~~/server/utils/osu/users";
import { tournamentTeamRegistrationCreateSchema } from "~~/shared/validation/tournament/registration";

export default defineProtectedTournamentHandler(async (event, { session, tournament }) => {
  if (tournament.type !== "teams") {
    throw new HTTPError({ status: 400, message: "Cannot register teams" });
  }

  const schema = tournamentTeamRegistrationCreateSchema(tournament.minTeamSize!);

  const body = v.parse(schema, await event.req.json());

  const users = await ensureUsers(...body.playerIds);

  await db.transaction(async (tx) => {
    const newTeam = await tx
      .insert(tournamentTeams)
      .values({
        name: body.name,
        tournamentId: tournament.id,
        captainUserId: Number(session.user.id),
      })
      .returning({
        id: tournamentTeams.id,
      });

    const participants = users.map<typeof tournamentParticipants.$inferInsert>((user) => {
      return {
        userId: user.id,
        tournamentTeamId: newTeam[0]!.id,
        tournamentId: tournament.id,
        osuId: user.osuId,
        username: user.username,
        countryCode: user.countryCode,
      };
    });

    await tx.insert(tournamentParticipants).values(participants);
  });
});
