import { createLot, parseLotBaru } from "@/lib/server/lots";
import { readJson, respond } from "@/lib/server/respond";
import { store } from "@/lib/server/store";

export function POST(req: Request) {
  return respond(async () => createLot(await store(), parseLotBaru(await readJson(req))), 201);
}
