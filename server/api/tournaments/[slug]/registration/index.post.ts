import dayjs from "dayjs";
import { HTTPError } from "nitro/h3";
import { db } from "~~/server/database/client";
import { tournamentParticipants } from "~~/server/database/schema";
import { defineProtectedTournamentHandler } from "~~/server/utils/handlers/protected/tournament.handler";

export default defineProtectedTournamentHandler(async (_, { tournament, session }) => {
  if (dayjs().isAfter(tournament.playerRegistrationEnd)) {
    throw new HTTPError({ status: 403, message: "Registration has ended" });
  }

  const existingRegistration = await db.query.tournamentParticipants.findFirst({
    where: {
      tournamentId: tournament.id,
      userId: Number(session.user.id),
    },
    columns: {
      id: true,
    },
  });

  if (existingRegistration) {
    throw new HTTPError({
      status: 400,
      message: "You are already registered for this tournament",
    });
  }

  await db.insert(tournamentParticipants).values({
    username: session.user.name,
    tournamentId: tournament.id,
    userId: Number(session.user.id),
    osuId: session.user.osuId,
    countryCode: session.user.countryCode,
  });
});
