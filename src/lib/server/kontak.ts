import { AppError } from "./error";

/** Samakan penulisan email dan nomor HP, mis. "+62 812-6655" menjadi "08126655". */
export function normalKontak(kontak: unknown): string {
  const k = typeof kontak === "string" ? kontak.trim().toLowerCase() : "";
  if (k.length <= 200 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(k)) return k;
  const angka = k.replace(/[\s().-]/g, "").replace(/^\+?62/, "0");
  if (/^0\d{8,13}$/.test(angka)) return angka;
  throw new AppError(400, "Isi email atau nomor HP yang benar.");
}
