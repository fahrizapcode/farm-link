import { wajibPeran } from "@/lib/server/akun";
import { readJson, respond } from "@/lib/server/respond";
import { store } from "@/lib/server/store";
import { setAktif } from "@/lib/server/tim";

export function PATCH(req: Request, ctx: RouteContext<"/api/tim/[id]">) {
  return respond(async () => {
    const body = (await readJson(req)) as { aktif?: unknown } | null;
    const admin = await wajibPeran(["admin"]);
    return setAktif(await store(), Number((await ctx.params).id), body?.aktif, admin.id);
  });
}
