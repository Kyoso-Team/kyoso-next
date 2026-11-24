import { HTTPError } from "nitro/h3";
import * as v from "valibot";
import { db } from "~~/server/database/client";
import { tournamentStaffApplications } from "~~/server/database/schema";
import { defineProtectedTournamentHandler } from "~~/server/utils/handlers/protected/tournament.handler";
import { staffRegistrationCreateSchema } from "~~/shared/validation/staff-registration";

export default defineProtectedTournamentHandler(async (event, { session, tournament }) => {
  const userId = Number(session.user.id);
  if (tournament.hostUserId === userId) {
    throw new HTTPError({ status: 403, message: "Host cannot apply for staff" });
  }

  const body = v.parse(staffRegistrationCreateSchema, await event.req.json());

  const existingApplication = await db.query.tournamentStaffApplications.findFirst({
    where: {
      tournamentId: tournament.id,
      userId,
    },
    columns: {
      id: true,
    },
  });

  if (existingApplication) {
    throw new HTTPError({ status: 400, message: "Application already exists" });
  }

  await db.insert(tournamentStaffApplications).values({
    tournamentId: tournament.id,
    userId,
    ...body,
  });
});
