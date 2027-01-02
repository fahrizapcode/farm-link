import { PENGELOLA_LOT } from "@/lib/peran";
import { wajibPeran } from "@/lib/server/akun";
import { addLotNote } from "@/lib/server/lots";
import { readJson, respond } from "@/lib/server/respond";
import { store } from "@/lib/server/store";

export function PATCH(req: Request, ctx: RouteContext<"/api/lots/[id]">) {
  return respond(async () => {
    const { id } = await ctx.params;
    const body = (await readJson(req)) as { catatan?: unknown } | null;
    const akun = await wajibPeran(PENGELOLA_LOT);
    return addLotNote(await store(), id, body?.catatan, akun.id);
  });
}
