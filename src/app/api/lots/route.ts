import { PENGELOLA_LOT } from "@/lib/peran";
import { wajibPeran } from "@/lib/server/akun";
import { createLot, parseLotBaru } from "@/lib/server/lots";
import { readJson, respond } from "@/lib/server/respond";
import { store } from "@/lib/server/store";

export function POST(req: Request) {
  return respond(async () => {
    const input = await readJson(req);
    const akun = await wajibPeran(PENGELOLA_LOT);
    return createLot(await store(), parseLotBaru(input), new Date(), akun.id);
  }, 201);
}
