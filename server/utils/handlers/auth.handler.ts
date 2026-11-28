import { defineHandler, type H3Event } from "nitro/h3";

import type { AppSession } from "#nuxt-better-auth";

export type ProtectedEventHandler<D> = (
  event: H3Event,
  data: {
    session: AppSession;
  },
) => Promise<D>;

export function defineProtectedEventHandler<D>(handler: ProtectedEventHandler<D>) {
  return defineHandler(async (event) => {
    const session = await requireUserSession(event);

    return await handler(event, {
      session,
    });
  });
}
