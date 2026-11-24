import { definePlugin } from "nitro";
import { useKV } from "nitro/kv";
import { useRuntimeConfig } from "nitro/runtime-config";
import redisDriver from "unstorage/drivers/redis";

export default definePlugin(() => {
  const storage = useKV();

  const driver = redisDriver({
    base: "redis",
    url: useRuntimeConfig().redis.url,
  });

  storage.mount("redis", driver);
});
