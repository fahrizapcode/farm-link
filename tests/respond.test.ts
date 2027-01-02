import { expect, it, vi } from "vitest";
import { AppError } from "@/lib/server/error";
import { readJson, respond } from "@/lib/server/respond";

it("meneruskan pesan error yang dikenal", async () => {
  const res = await respond(async () => {
    throw new AppError(409, "Sudah dipakai");
  });
  expect(res.status).toBe(409);
  expect(await res.json()).toEqual({ error: "Sudah dipakai" });
});

it("tidak membocorkan detail error internal", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  const res = await respond(async () => {
    throw new Error("rahasia di /home/x");
  });
  expect(res.status).toBe(500);
  expect(await res.text()).not.toContain("rahasia");
  log.mockRestore();
});

it("hanya menerima JSON", async () => {
  const req = (type: string, body: string) =>
    new Request("http://x", { method: "POST", body, headers: { "content-type": type } });
  await expect(readJson(req("text/plain", "{}"))).rejects.toThrow(AppError);
  await expect(readJson(req("application/json", "{"))).rejects.toThrow(AppError);
  expect(await readJson(req("application/json", '{"a":1}'))).toEqual({ a: 1 });
});
