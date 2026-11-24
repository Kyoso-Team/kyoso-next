import { eq } from "drizzle-orm";
import { HTTPError, getValidatedRouterParams } from "nitro/h3";
import * as v from "valibot";
import { db } from "~~/server/database/client";
import type { MappoolEntry } from "~~/server/database/schema";
import { tournamentMappoolEntry } from "~~/server/database/schema";
import { mappoolService } from "~~/server/services/mappools";
import type { SessionPayload } from "~~/server/utils/auth";
import { defineProtectedTournamentHandler } from "~~/server/utils/handlers/protected/tournament.handler";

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

  await db
    .delete(tournamentMappoolEntry)
    .where(eq(tournamentMappoolEntry.id, existingSuggestion.id));
});
