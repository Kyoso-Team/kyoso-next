import { desc, eq, type InferEnum } from "drizzle-orm";
import { db } from "~~/server/database/client";
import type { StaffRoles } from "~~/server/database/schema";
import { tournamentAccess, users } from "~~/server/database/schema";
import { defineTournamentAccessHandler } from "~~/server/utils/handlers/tournament-access.handler";

const order: InferEnum<typeof StaffRoles>[] = [
  "admin",
  "gfx",
  "mappooler",
  "playtester",
  "commentator",
  "streamer",
  "referee",
];

export default defineTournamentAccessHandler(async (_event, { tournament }) => {
  const sq = db
    .select()
    .from(tournamentAccess)
    .where(eq(tournamentAccess.tournamentId, tournament.id))
    .as("staff_access");

  const result = await db
    .select({
      user: pick(users, {
        id: true,
        osuId: true,
        username: true,
        countryCode: true,
      }),
      roles: sq.roles,
      createdAt: sq.createdAt,
    })
    .from(users)
    .innerJoin(sq, eq(users.id, sq.userId))
    .orderBy(desc(sq.createdAt));

  const host = await db
    .select(
      pick(users, {
        id: true,
        osuId: true,
        username: true,
        countryCode: true,
      }),
    )
    .from(users)
    .where(eq(users.id, tournament.hostUserId))
    .limit(1)
    .then((res) => res[0]!);

  const groups = order
    .map((role) => ({
      role,
      staff: result
        .filter((entry) => entry.roles.includes(role))
        .map((entry) => ({ ...entry.user, roles: entry.roles })),
    }))
    .filter((group) => group.staff.length > 0);

  const hostRoles = result.find((entry) => entry.user.id === host.id)?.roles ?? [];

  return [{ role: "host", staff: [{ ...host, roles: ["host", ...hostRoles] }] }, ...groups];
});
