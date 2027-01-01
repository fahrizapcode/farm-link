import { expect, it } from "vitest";
import { canonicalJson } from "@/lib/proof/canonical";

it("mengabaikan urutan kunci", () => {
  expect(canonicalJson({ b: 1, a: { d: "x", c: [2, 1] } })).toBe('{"a":{"c":[2,1],"d":"x"},"b":1}');
  expect(canonicalJson({ a: 1, b: 2 })).toBe(canonicalJson({ b: 2, a: 1 }));
});

it("menyamakan bentuk Unicode", () => {
  expect(canonicalJson("e\u0301")).toBe(canonicalJson("\u00e9"));
});

it("menolak nilai yang tidak punya bentuk JSON pasti", () => {
  expect(() => canonicalJson(NaN)).toThrow(TypeError);
  expect(() => canonicalJson({ a: undefined } as never)).toThrow(TypeError);
  expect(() => canonicalJson(null as never)).toThrow(TypeError);
});
