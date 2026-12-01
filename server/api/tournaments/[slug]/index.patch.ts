import { eq } from "drizzle-orm";
import { createEvlogError } from "evlog";
import * as v from "valibot";
import { db } from "~~/server/database/client";
import { tournaments } from "~~/server/database/schema";
import { defineTournamentAccessHandler } from "~~/server/utils/handlers/tournament-access.handler";
import { updateTournamentSchema } from "~~/shared/validation/tournament";

export default defineTournamentAccessHandler(async (event, { tournament }) => {
  const body = v.parse(updateTournamentSchema, await event.req.json());

  const existingTournament = await db.query.tournaments.findFirst({
    where: {
      slug: tournament.slug,
    },
  });

  const tournamentEntry = {
    ...existingTournament,
    ...body,
  };

  const validatedTournament = v.safeParse(updateTournamentSchema, tournamentEntry);

  if (!validatedTournament.success) {
    throw createEvlogError({
      status: 422,
      code: "VALIDATION_ERROR",
      message: "Tournament data is invalid",
      internal: { issues: validatedTournament.issues },
    });
  }

  const { output } = validatedTournament;

  if (output.type === "solo") {
    body.maxTeamSize = null;
    body.minTeamSize = null;
  }

  await db
    .update(tournaments)
    .set({
      ...body,
    })
    .where(eq(tournaments.slug, tournament.slug));
});
