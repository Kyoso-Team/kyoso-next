import { db } from "~~/server/database/client";
import { defineProtectedEventHandler } from "~~/server/utils/handlers/auth.handler";

export default defineProtectedEventHandler(async (_event, { session }) => {
  return db.query.staffInvites.findMany({
    where: {
      sentToUserId: Number(session.user.id),
    },
  });
});
