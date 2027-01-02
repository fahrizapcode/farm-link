import type { DatabaseSync } from "node:sqlite";
import { io } from "next/cache";
import { openDb } from "./db";
import { seedIfEmpty, seedPenggunaIfEmpty } from "./seed";

// Disimpan di globalThis supaya hot reload tidak membuka koneksi baru terus.
const g = globalThis as typeof globalThis & { __farmlinkDb?: DatabaseSync };

/** Koneksi langsung, hanya untuk kode yang pasti berjalan saat ada permintaan (proxy). */
export function storeLangsung(): DatabaseSync {
  if (!g.__farmlinkDb) {
    const db = openDb(process.env.DATABASE_PATH ?? ".data/farmlink.db");
    seedIfEmpty(db);
    seedPenggunaIfEmpty(db);
    g.__farmlinkDb = db;
  }
  return g.__farmlinkDb;
}

/** Database aplikasi. Menunggu io() supaya isinya tidak ikut dibekukan saat build. */
export async function store(): Promise<DatabaseSync> {
  await io();
  return storeLangsung();
}
