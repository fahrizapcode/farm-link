import { AppError } from "./error";
import { StellarNotConfigured, TxRejected } from "./stellar";

/** Jalankan handler dan ubah error yang dikenal menjadi jawaban JSON. */
export async function respond(fn: () => Promise<unknown>, status = 200): Promise<Response> {
  try {
    return Response.json(await fn(), { status });
  } catch (e) {
    if (e instanceof AppError) return Response.json({ error: e.message }, { status: e.status });
    if (e instanceof StellarNotConfigured) return Response.json({ error: e.message }, { status: 503 });
    if (e instanceof TxRejected) return Response.json({ error: e.message }, { status: 502 });
    console.error(e);
    return Response.json({ error: "Terjadi kesalahan di server. Coba lagi." }, { status: 500 });
  }
}

/** Wajib JSON, supaya formulir dari situs lain tidak bisa memicu perubahan. */
export async function readJson(req: Request): Promise<unknown> {
  if (!req.headers.get("content-type")?.startsWith("application/json")) {
    throw new AppError(400, "Permintaan harus berupa JSON.");
  }
  try {
    return await req.json();
  } catch {
    throw new AppError(400, "JSON tidak sah.");
  }
}
