import type { DatabaseSync } from "node:sqlite";
import { io } from "next/cache";
import { openDb } from "./db";
import { seedIfEmpty } from "./seed";

// Disimpan di globalThis supaya hot reload tidak membuka koneksi baru terus.
const g = globalThis as typeof globalThis & { __farmlinkDb?: DatabaseSync };

/** Database aplikasi. Menunggu io() supaya isinya tidak ikut dibekukan saat build. */
export async function store(): Promise<DatabaseSync> {
  await io();
  if (!g.__farmlinkDb) {
    const db = openDb(process.env.DATABASE_PATH ?? ".data/farmlink.db");
    seedIfEmpty(db);
    g.__farmlinkDb = db;
  }
  return g.__farmlinkDb;
}
