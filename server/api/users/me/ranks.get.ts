import { db } from "~~/server/database/client";
import { defineProtectedEventHandler } from "~~/server/utils/handlers/auth.handler";

export default defineProtectedEventHandler(async (_, { session }) => {
  return db.query.userRanks.findFirst({
    where: {
      userId: Number(session.user.id),
    },
  });
});
