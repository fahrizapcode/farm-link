import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { BERANDA, bolehBuka, type Peran } from "@/lib/peran";
import { AppError } from "./error";
import { UMUR_PANJANG_MS, UMUR_SINGKAT_MS, bacaSesi, buatSesi, hapusSesi, type Akun } from "./sesi";
import { store } from "./store";

export const COOKIE_SESI = "farmlink_sesi";

/** Akun yang sedang masuk. Selalu dibaca dari database, jadi pencabutan akses langsung berlaku. */
export const akunSaatIni = cache(async (): Promise<Akun | null> => {
  const token = (await cookies()).get(COOKIE_SESI)?.value;
  return token ? bacaSesi(await store(), token) : null;
});

export async function mulaiSesi(akun: Akun, ingat: boolean) {
  const db = await store();
  const jar = await cookies();
  hapusSesi(db, jar.get(COOKIE_SESI)?.value);
  const umur = ingat ? UMUR_PANJANG_MS : UMUR_SINGKAT_MS;
  jar.set(COOKIE_SESI, buatSesi(db, akun.id, umur), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(ingat && { maxAge: umur / 1000 }),
  });
}

export async function akhiriSesi() {
  const jar = await cookies();
  hapusSesi(await store(), jar.get(COOKIE_SESI)?.value);
  jar.delete(COOKIE_SESI);
}

/** Untuk API: tolak kalau belum masuk atau perannya tidak sesuai. */
export async function wajibPeran(boleh: readonly Peran[]): Promise<Akun> {
  const akun = await akunSaatIni();
  if (!akun) throw new AppError(401, "Sesi habis. Masuk lagi untuk melanjutkan.");
  if (!boleh.includes(akun.peran)) throw new AppError(403, "Peran Anda tidak punya akses untuk tindakan ini.");
  return akun;
}

/** Untuk halaman: alihkan kalau akun ini tidak boleh membuka `path`. */
export async function wajibHalaman(path: string): Promise<Akun> {
  const akun = await akunSaatIni();
  if (!akun) redirect(`/masuk?next=${encodeURIComponent(path)}`);
  if (!bolehBuka(akun.peran, path)) redirect(BERANDA[akun.peran]);
  return akun;
}
