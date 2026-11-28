import { defineCachedHandler } from "nitro/cache";
import { getValidatedRouterParams } from "nitro/h3";
import * as v from "valibot";

import { db } from "../../database/client";

export default defineCachedHandler(
  async (event) => {
    const { beatmapId } = await getValidatedRouterParams(
      event,
      v.object({
        beatmapId: v.pipe(v.string(), v.toNumber(), v.integer()),
      }),
    );

    const result = await db.query.osuBeatmapFile.findFirst({
      where: {
        beatmapId,
      },
      columns: {
        fileContents: true,
      },
    });

    event.res.headers.set("content-type", "text/plain");

    return result?.fileContents;
  },
  {
    maxAge: 60 * 60 * 24 * 7,
    name: "osu-beatmap-file",
  },
);
