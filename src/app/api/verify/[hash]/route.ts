import { LotError } from "@/lib/server/lots";
import { respond } from "@/lib/server/respond";
import { stellarTestnet } from "@/lib/server/stellar";
import { store } from "@/lib/server/store";
import { verifyLot } from "@/lib/server/verify";

export function GET(_req: Request, ctx: RouteContext<"/api/verify/[hash]">) {
  return respond(async () => {
    const { hash } = await ctx.params;
    const hasil = await verifyLot(await store(), hash.toLowerCase(), stellarTestnet);
    if (!hasil) throw new LotError(404, "Hash tidak ditemukan.");
    return hasil;
  });
}
