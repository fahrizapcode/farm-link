import { tujuanSetelahMasuk } from "@/lib/peran";
import { mulaiSesi } from "@/lib/server/akun";
import { masukDenganSandi } from "@/lib/server/masuk";
import { readJson, respond } from "@/lib/server/respond";
import { store } from "@/lib/server/store";

export function POST(req: Request) {
  return respond(async () => {
    const b = ((await readJson(req)) ?? {}) as Record<string, unknown>;
    const akun = await masukDenganSandi(await store(), b.kontak, b.sandi);
    await mulaiSesi(akun, b.ingat === true);
    return { tujuan: tujuanSetelahMasuk(akun.peran, b.next) };
  });
}
