import { sendJson } from "./send-json";

/**
 * Masuk, ganti akun, atau keluar, lalu buka halaman tujuan dari server.
 * Halaman dimuat ulang penuh supaya isi milik akun sebelumnya tidak tersisa di cache browser.
 */
export async function bukaSesi(url: string, body: Record<string, unknown> = {}) {
  const next = new URLSearchParams(window.location.search).get("next");
  const { tujuan } = await sendJson<{ tujuan: string }>(url, { ...body, next });
  window.location.assign(tujuan);
}
