import { getValidatedRouterParams, HTTPError } from "nitro/h3";
import * as v from "valibot";
import { db } from "~~/server/database/client";
import { defineProtectedEventHandler } from "~~/server/utils/handlers/auth.handler";
import { ensureUsers } from "~~/server/utils/osu/users";

// POST because a cache miss triggers a side effect: the player is fetched from
// the osu! API and imported into the database before being returned.
export default defineProtectedEventHandler(async (event) => {
  const { osuId } = await getValidatedRouterParams(
    event,
    v.object({
      osuId: v.pipe(v.string(), v.toNumber(), v.integer(), v.minValue(1)),
    }),
  );

  const getUserSummary = () =>
    db.query.users.findFirst({
      where: {
        osuId,
      },
      columns: {
        osuId: true,
        username: true,
        countryCode: true,
      },
      with: {
        ranks: {
          columns: {
            osuRank: true,
          },
        },
      },
    });

  let user = await getUserSummary();

  if (!user) {
    await ensureUsers(osuId);
    user = await getUserSummary();
  }

  if (!user) {
    throw new HTTPError({
      status: 404,
      message: "Player not found",
    });
  }

  return {
    osuId: user.osuId,
    username: user.username,
    countryCode: user.countryCode,
    osuRank: user.ranks.osuRank,
  };
});
