import { openDb } from "@/lib/server/db";
import { seedIfEmpty } from "@/lib/server/seed";

export function dbContoh() {
  const db = openDb(":memory:");
  seedIfEmpty(db);
  return db;
}
