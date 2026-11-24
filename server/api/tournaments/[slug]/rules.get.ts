import { defineCachedFunction } from "nitro/cache";
import { db } from "~~/server/database/client";
import { defineTournamentHandler } from "~~/server/utils/handlers/public/tournament.handler";

const getRules = defineCachedFunction(
  async (slug: string) => {
    const rules = await db.query.tournaments.findFirst({
      columns: {
        rules: true,
      },
      where: {
        slug,
      },
    });

    return rules?.rules;
  },
  {
    maxAge: 60 * 60 * 24,
    name: "rules",
    getKey: (slug: string) => `${slug}-rules`,
  },
);

export default defineTournamentHandler(async (_event, { tournament }) => {
  return await getRules(tournament.slug);
});
