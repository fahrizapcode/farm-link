import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { migrations } from "./migrations";

/** Jalankan fn dalam satu transaksi tulis; batal semua kalau ada yang gagal. */
export function transaction<T>(db: DatabaseSync, fn: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try {
    const hasil = fn();
    db.exec("COMMIT");
    return hasil;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

export function migrate(db: DatabaseSync) {
  transaction(db, () => {
    const { user_version } = db.prepare("PRAGMA user_version").get() as { user_version: number };
    for (const sql of migrations.slice(user_version)) db.exec(sql);
    db.exec(`PRAGMA user_version = ${migrations.length}`);
  });
}

export function openDb(path: string): DatabaseSync {
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec("PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;");
  migrate(db);
  return db;
}
