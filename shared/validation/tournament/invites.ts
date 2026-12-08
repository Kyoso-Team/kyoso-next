import { createInsertSchema } from "drizzle-orm/valibot";
import * as v from "valibot";
import { staffInvites } from "~~/server/database/schema";

export const inviteCreateSchema = v.pipe(
  v.omit(
    createInsertSchema(staffInvites, {
      roles: (schema) => v.array(schema),
    }),
    ["tournamentId", "sentByUserId"],
  ),
);

export type InviteCreate = v.InferOutput<typeof inviteCreateSchema>;
