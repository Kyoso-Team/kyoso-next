import { Result, TaggedError } from "better-result";
import { db } from "~~/server/database/client";

import type { tournamentMappool } from "../database/schema";

class MappoolNotFoundError extends TaggedError("MappoolNotFoundError")<{
  status: number;
  message: string;
}> {}

class MappoolFinalizedError extends TaggedError("MappoolFinalizedError")<{
  status: number;
  message: string;
}> {}

class MappoolService {
  constructor() {}

  /* oxlint-disable */
  private async getMappoolById(
    mappoolId: number,
  ): Promise<Result<typeof tournamentMappool.$inferSelect, MappoolNotFoundError>> {
    const mappool = await db.query.tournamentMappool.findFirst({
      where: {
        id: mappoolId,
      },
    });

    if (!mappool) {
      return Result.err(
        new MappoolNotFoundError({
          status: 404,
          message: "Mappool not found",
        }),
      );
    }

    return Result.ok(mappool);
  }

  public ensureMappool(mappoolId: number) {
    return Result.gen(async function* () {
      const mappool = yield* Result.await(this.getMappoolById(mappoolId));

      if (mappool.finalizedAt || mappool.releasedAt) {
        yield* new MappoolFinalizedError({
          status: 400,
          message: "Mappool is finalized",
        });
      }

      return Result.ok(mappool);
    }, this);
  }
}

export const mappoolService = new MappoolService();
