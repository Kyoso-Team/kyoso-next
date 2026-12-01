import { drizzle } from "drizzle-orm/postgres-js";
import { EnhancedQueryLogger } from "drizzle-query-logger";
import { useRuntimeConfig } from "nitro/runtime-config";

import { relations } from "./relations.ts";

const runtimeConfig = useRuntimeConfig();

export const db = drizzle(runtimeConfig.database.url, {
  logger: process.env.NODE_ENV === "development" ? new EnhancedQueryLogger() : undefined,
  relations,
});
