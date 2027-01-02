import { wajibPeran } from "@/lib/server/akun";
import { readJson, respond } from "@/lib/server/respond";
import { store } from "@/lib/server/store";
import { buatTautanSandi } from "@/lib/server/tim";

export function POST(req: Request, ctx: RouteContext<"/api/tim/[id]/tautan">) {
  return respond(async () => {
    await readJson(req);
    const admin = await wajibPeran(["admin"]);
    const { anggota, token } = buatTautanSandi(await store(), Number((await ctx.params).id), new Date(), admin.id);
    return { anggota, tautan: `/buat-sandi/${token}` };
  }, 201);
}
