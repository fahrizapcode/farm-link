import { wajibPeran } from "@/lib/server/akun";
import { readJson, respond } from "@/lib/server/respond";
import { store } from "@/lib/server/store";
import { undangAnggota } from "@/lib/server/tim";

export function POST(req: Request) {
  return respond(async () => {
    const body = await readJson(req);
    const admin = await wajibPeran(["admin"]);
    const { anggota, token } = undangAnggota(await store(), body, new Date(), admin.id);
    return { anggota, tautan: `/buat-sandi/${token}` };
  }, 201);
}
