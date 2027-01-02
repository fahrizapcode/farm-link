import { akhiriSesi } from "@/lib/server/akun";
import { readJson, respond } from "@/lib/server/respond";

export function POST(req: Request) {
  return respond(async () => {
    await readJson(req);
    await akhiriSesi();
    return { tujuan: "/masuk" };
  });
}
