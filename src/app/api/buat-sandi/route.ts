import { BERANDA } from "@/lib/peran";
import { mulaiSesi } from "@/lib/server/akun";
import { readJson, respond } from "@/lib/server/respond";
import { store } from "@/lib/server/store";
import { pakaiTautan } from "@/lib/server/tim";

export function POST(req: Request) {
  return respond(async () => {
    const b = ((await readJson(req)) ?? {}) as Record<string, unknown>;
    const akun = await pakaiTautan(await store(), typeof b.token === "string" ? b.token : "", b.sandi);
    await mulaiSesi(akun, false);
    return { tujuan: BERANDA[akun.peran] };
  });
}
