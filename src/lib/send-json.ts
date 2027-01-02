export class KirimError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Kirim JSON ke API aplikasi; lempar pesan dari server kalau gagal. */
export async function sendJson<T>(url: string, body: unknown, method: "POST" | "PATCH" = "POST"): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  } catch {
    throw new KirimError(0, "Tidak bisa menghubungi server. Periksa koneksi lalu coba lagi.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new KirimError(res.status, data?.error ?? "Permintaan gagal. Coba lagi.");
  return data as T;
}
