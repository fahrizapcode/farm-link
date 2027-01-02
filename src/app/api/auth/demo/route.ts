import { tujuanSetelahMasuk } from "@/lib/peran";
import { mulaiSesi } from "@/lib/server/akun";
import { AppError } from "@/lib/server/error";
import { demoAktif, masukDemo } from "@/lib/server/masuk";
import { readJson, respond } from "@/lib/server/respond";
import { store } from "@/lib/server/store";

export function POST(req: Request) {
  return respond(async () => {
    const b = ((await readJson(req)) ?? {}) as Record<string, unknown>;
    if (!demoAktif()) throw new AppError(404, "Mode demo tidak aktif.");
    const akun = masukDemo(await store(), b.peran);
    await mulaiSesi(akun, false);
    return { tujuan: tujuanSetelahMasuk(akun.peran, b.next) };
  });
}
