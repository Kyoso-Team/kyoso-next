import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { definePlugin } from "nitro";
import { useRuntimeConfig } from "nitro/runtime-config";
import Pool from "postgres";

export default definePlugin(async () => {
  if (process.env.NODE_ENV === "production") {
    await runMigrations();
  }
});

async function runMigrations() {
  const runtimeConfig = useRuntimeConfig();
  const dbUrl = runtimeConfig.database.url;

  if (!dbUrl) {
    throw new Error("DATABASE_URL is required for migrations");
  }

  console.info("Starting database migrations...");

  const client = Pool(dbUrl, { max: 1 });
  const db = drizzle({ client });

  try {
    await migrate(db, { migrationsFolder: "./server/database/migrations" });
    console.log("Database migrations completed successfully");
  } catch (error) {
    console.error("Migration failed:", error);
    throw error;
  } finally {
    await client.end();
  }
}
