import "server-only";
import postgres from "postgres";

let client: ReturnType<typeof postgres> | undefined;

/** Lazily creates a server-only PostgreSQL client for Neon. */
export function getDb() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not configured.");
  if (!client) {
    client = postgres(connectionString, { ssl: "require", max: 5, idle_timeout: 20, connect_timeout: 10, prepare: false });
  }
  return client;
}
