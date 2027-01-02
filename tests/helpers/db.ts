import { openDb } from "@/lib/server/db";
import { seedIfEmpty, seedPenggunaIfEmpty } from "@/lib/server/seed";

export function dbContoh() {
  const db = openDb(":memory:");
  seedIfEmpty(db);
  seedPenggunaIfEmpty(db);
  return db;
}
