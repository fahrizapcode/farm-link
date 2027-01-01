import { anchorLot } from "@/lib/server/anchor";
import { readJson, respond } from "@/lib/server/respond";
import { stellarTestnet } from "@/lib/server/stellar";
import { store } from "@/lib/server/store";

export function POST(req: Request, ctx: RouteContext<"/api/lots/[id]/anchor">) {
  return respond(async () => {
    await readJson(req);
    const { id } = await ctx.params;
    return anchorLot(await store(), id, stellarTestnet);
  });
}
