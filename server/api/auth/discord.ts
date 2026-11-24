import { generateState } from "arctic";
import { defineHandler } from "nitro";
import { redirect } from "nitro/h3";
import { useKV } from "nitro/kv";
import { discordOAuth, redisStateKey } from "~~/server/utils/oauth";

export default defineHandler(async () => {
  const state = generateState();

  const discordAuthUrl = discordOAuth.createAuthorizationURL(state, null, ["identify"]);

  await useKV("redis").setItem(redisStateKey("discord", state), 1, { ttl: 300 });

  return redirect(discordAuthUrl.href, 302);
});
