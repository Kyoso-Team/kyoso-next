import { eq, sql } from "drizzle-orm";
import { HTTPError, getValidatedRouterParams } from "nitro/h3";
import * as v from "valibot";
import { db } from "~~/server/database/client";
import type { MappoolEntry } from "~~/server/database/schema";
import { tournamentMappoolEntry } from "~~/server/database/schema";
import { mappoolService } from "~~/server/services/mappools";
import type { SessionPayload } from "~~/server/utils/auth";
import { defineProtectedTournamentHandler } from "~~/server/utils/handlers/protected/tournament.handler";
import { strippedMappoolEntryUpdateSchema } from "~~/shared/validation/tournament/mappools";

const checkSuggestion = async (suggestion: MappoolEntry | undefined, session: SessionPayload) => {
  if (!suggestion) {
    throw new HTTPError({
      status: 404,
      message: "Suggestion not found",
    });
  }

  if (suggestion.submittedByUserId !== Number(session.user.id)) {
    throw new HTTPError({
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

  const body = v.parse(strippedMappoolEntryUpdateSchema, await event.req.json());

  const suggestion = await db.query.tournamentMappoolEntry.findFirst({
    where: {
      id,
    },
  });

  const { existingSuggestion } = await checkSuggestion(suggestion, session);

  const mappoolResult = await mappoolService.ensureMappool(existingSuggestion.tournamentMappoolId);

  if (mappoolResult.isErr()) {
    throw new HTTPError({
      status: mappoolResult.error.status,
      message: mappoolResult.error.message,
    });
  }

  const mappool = mappoolResult.value;

  if (body.slot) {
    const poolSlot = mappool.mappoolSlots.find((candidate) => candidate.name === body.slot);

    if (!poolSlot) {
      throw new HTTPError({
        status: 400,
        message: `Unknown slot "${body.slot}"`,
      });
    }

    if (body.position && (body.position < 1 || body.position > poolSlot.count)) {
      throw new HTTPError({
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
