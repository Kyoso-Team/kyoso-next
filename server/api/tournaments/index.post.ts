import * as v from "valibot";
import { db } from "~~/server/database/client";
import { tournaments } from "~~/server/database/schema";
import { defineProtectedEventHandler } from "~~/server/utils/handlers/auth.handler";
import { createTournamentSchema } from "~~/shared/validation/tournament";

export default defineProtectedEventHandler(async (event, { session }) => {
  const body = v.parse(createTournamentSchema, await event.req.json());

  return db.insert(tournaments).values({
    ...body,
    bwsSettings: {
      x: 0.9937,
      y: 2,
      z: 1,
      type: "linear",
      year: null,
    },
    hostUserId: Number(session.user.id),
  });
});
