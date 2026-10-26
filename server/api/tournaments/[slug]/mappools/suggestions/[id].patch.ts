import { eq, sql } from "drizzle-orm";
import * as v from "valibot";
import { db } from "~~/server/database/client";
import type { MappoolEntry } from "~~/server/database/schema";
import { tournamentMappoolEntry } from "~~/server/database/schema";
import type { SessionPayload } from "~~/server/utils/auth";
import { strippedMappoolEntryUpdateSchema } from "~~/shared/validation/tournament/mappools";

const checkSuggestion = async (suggestion: MappoolEntry | undefined, session: SessionPayload) => {
  if (!suggestion) {
    throw createError({
      status: 404,
      message: "Suggestion not found",
    });
  }

  if (suggestion.submittedByUserId !== Number(session.user.id)) {
    throw createError({
      status: 403,
      message: "Can only update own suggestions",
    });
  }

  return { existingSuggestion: suggestion };
};

export default defineProtectedTournamentHandler(async (event, { session }) => {
  const { id } = await getValidatedRouterParams(event, (params) =>
    v.parse(
      v.object({
        id: v.pipe(v.string(), v.toNumber()),
      }),
      params,
    ),
  );

  const body = await readValidatedBody(event, (body) =>
    v.parse(strippedMappoolEntryUpdateSchema, body),
  );

  const suggestion = await db.query.tournamentMappoolEntry.findFirst({
    where: {
      id,
    },
  });

  const { existingSuggestion } = await checkSuggestion(suggestion, session);

  const mappool = await db.query.tournamentMappool.findFirst({
    where: {
      id: existingSuggestion.tournamentMappoolId,
    },
  });

  if (!mappool) {
    throw createError({
      status: 404,
      message: "Mappool not found",
    });
  }

  if (mappool.releasedAt) {
    throw createError({
      status: 409,
      message: "Mappool is published and read-only",
    });
  }

  if (body.slot) {
    const poolSlot = mappool.mappoolSlots.find((candidate) => candidate.name === body.slot);

    if (!poolSlot) {
      throw createError({
        status: 400,
        message: `Unknown slot "${body.slot}"`,
      });
    }

    if (body.position && (body.position < 1 || body.position > poolSlot.count)) {
      throw createError({
        status: 400,
        message: `Position ${body.position} is out of range for slot "${poolSlot.name}" (1-${poolSlot.count})`,
      });
    }
  }

  const affectedIds: number[] = [];

  const updatedRows = await db.transaction(async (tx) => {
    if (body.position && body.slot) {
      const takenSlot = await tx.query.tournamentMappoolEntry.findFirst({
        where: {
          slot: body.slot,
          position: body.position,
          tournamentMappoolId: existingSuggestion.tournamentMappoolId,
          id: {
            NOT: {
              eq: existingSuggestion.id,
            },
          },
        },
        columns: {
          id: true,
          slot: true,
          position: true,
        },
      });

      if (takenSlot) {
        await tx.execute(sql`SET CONSTRAINTS ALL DEFERRED`);
        await tx
          .update(tournamentMappoolEntry)
          .set({
            slot: existingSuggestion.slot ?? null,
            position: existingSuggestion.position ?? null,
          })
          .where(eq(tournamentMappoolEntry.id, takenSlot.id));
        affectedIds.push(takenSlot.id);
      }
    }

    const rows = await tx
      .update(tournamentMappoolEntry)
      .set({
        ...body,
        statOverrides:
          body.modBits !== undefined
            ? {
                ...existingSuggestion.statOverrides,
                ...body.statOverrides,
                clockRate: undefined,
              }
            : body.statOverrides,
      })
      .where(eq(tournamentMappoolEntry.id, existingSuggestion.id))
      .returning();
    affectedIds.push(existingSuggestion.id);

    return rows;
  });

  return {
    affectedIds,
    entry: updatedRows[0]!,
  };
});
