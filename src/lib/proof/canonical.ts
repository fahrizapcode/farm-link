export type CanonicalValue = string | number | CanonicalValue[] | { [key: string]: CanonicalValue };

/**
 * JSON dengan urutan kunci tetap dan tanpa spasi, supaya data yang sama
 * selalu menghasilkan byte (dan hash) yang sama di mesin mana pun.
 */
export function canonicalJson(value: CanonicalValue): string {
  if (typeof value === "string") return JSON.stringify(value.normalize("NFC"));
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new TypeError("Angka harus terbatas");
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  if (value === null || typeof value !== "object") throw new TypeError("Nilai tidak didukung");
  const isi = Object.keys(value)
    .sort()
    .map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`);
  return `{${isi.join(",")}}`;
}
