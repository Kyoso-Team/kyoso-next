import { and, eq, inArray } from "drizzle-orm";
import * as v from "valibot";
import { db } from "~~/server/database/client";
import { tournamentMappool, tournamentMappoolEntry } from "~~/server/database/schema";
import { mappoolUpdateSchema } from "~~/shared/validation/tournament/mappools";

export default defineTournamentAccessHandler(async (event, { tournament }) => {
  const { id } = await getValidatedRouterParams(event, (params) =>
    v.parse(v.object({ id: v.pipe(v.string(), v.toNumber()) }), params),
  );

  const body = await readValidatedBody(event, (input) => v.parse(mappoolUpdateSchema, input));

  const mappool = await db.query.tournamentMappool.findFirst({
    where: {
      id,
    },
  });

  if (!mappool) {
    throw createError({
      statusCode: 404,
      message: "Mappool not found",
    });
  }

  const round = await db.query.tournamentRounds.findFirst({
    where: {
      id: mappool.roundId,
      tournamentId: tournament.id,
    },
    columns: {
      id: true,
    },
  });

  if (!round) {
    throw createError({
      statusCode: 404,
      message: "Mappool not found",
    });
  }

  if (mappool.finalizedAt) {
    throw createError({
      statusCode: 409,
      message: "Mappool is finalized and slots are locked",
    });
  }

  const assignedEntries = await db.query.tournamentMappoolEntry.findMany({
    where: {
      tournamentMappoolId: mappool.id,
    },
    columns: {
      id: true,
      slot: true,
      position: true,
    },
  });

  const strandedEntryIds = assignedEntries
    .filter((entry) => {
      if (!entry.slot) return false;
      const slot = body.mappoolSlots.find((candidate) => candidate.name === entry.slot);
      return !slot || (entry.position !== null && entry.position > slot.count);
    })
    .map((entry) => entry.id);

  return db.transaction(async (tx) => {
    const [mappoolUpdated] = await tx
      .update(tournamentMappool)
      .set({ mappoolSlots: body.mappoolSlots })
      .where(eq(tournamentMappool.id, mappool.id))
      .returning();

    if (strandedEntryIds.length > 0) {
      await tx
        .update(tournamentMappoolEntry)
        .set({ slot: null, position: null })
        .where(
          and(
            eq(tournamentMappoolEntry.tournamentMappoolId, mappool.id),
            inArray(tournamentMappoolEntry.id, strandedEntryIds),
          ),
        );
    }

    return mappoolUpdated;
  });
});
