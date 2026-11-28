import { createAuthMiddleware } from "evlog/better-auth";
import { defineHandler } from "nitro/h3";

let identify: ReturnType<typeof createAuthMiddleware> | undefined;

export default defineHandler(async (event) => {
  identify ??= createAuthMiddleware(serverAuth(event), {
    exclude: ["/api/auth/**", "/api/public/**"],
    include: ["/api/**"],
  });

  if (!event.context.log) return;

  const path = event.url.pathname + event.url.search;

  //@ts-expect-error
  await identify(event.context.log, event.req.headers, path);
});
