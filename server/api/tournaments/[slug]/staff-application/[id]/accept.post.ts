import { eq } from "drizzle-orm";
import { HTTPError, getValidatedRouterParams } from "nitro/h3";
import * as v from "valibot";
import { db } from "~~/server/database/client";
import { tournamentAccess, tournamentStaffApplications } from "~~/server/database/schema";
import { defineTournamentAccessHandler } from "~~/server/utils/handlers/tournament-access.handler";
import { acceptStaffRegistrationSchema } from "~~/shared/validation/staff-registration";

export default defineTournamentAccessHandler(async (event, { tournament }) => {
  const { id: staffApplicationId } = await getValidatedRouterParams(
    event,
    v.object({
      id: v.pipe(v.string(), v.toNumber()),
    }),
  );

  const body = v.parse(acceptStaffRegistrationSchema, await event.req.json());

  const application = await db.query.tournamentStaffApplications.findFirst({
    where: {
      id: staffApplicationId,
    },
    columns: {
      id: true,
      roles: true,
      userId: true,
    },
  });

  if (!application) {
    throw new HTTPError({ status: 404, message: "Application not found" });
  }

  if (body.roles) {
    const providedRoles = new Set(body.roles);
    const availableRoles = new Set(application.roles);

    if (!availableRoles.isSupersetOf(providedRoles)) {
      throw new HTTPError({ status: 400, message: "Invalid roles provided" });
    }
  }

  const roles = body.roles ?? application.roles;

  await db.transaction(async (tx) => {
    await tx.insert(tournamentAccess).values({
      userId: application.userId,
      roles,
      tournamentId: tournament.id,
    });

    await tx
      .delete(tournamentStaffApplications)
      .where(eq(tournamentStaffApplications.id, application.id));
  });
});
