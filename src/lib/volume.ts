import { koperasi, type Komoditas } from "@/lib/data";

export type SetoranVolume = {
  kebunId: string;
  namaKebun: string;
  namaPetani: string;
  komoditas: Komoditas;
  luasHa: number;
  beratKg: number;
};

export type VolumeKebun = Omit<SetoranVolume, "beratKg"> & {
  kg: number;
  kapasitasKg: number;
  lebih: boolean;
};

/** Bandingkan berat setoran tiap kebun asal dengan perkiraan hasil tahunannya. */
export function volumePerKebun(setoran: SetoranVolume[]): VolumeKebun[] {
  const perKebun = new Map<string, VolumeKebun>();
  for (const { beratKg, ...s } of setoran) {
    const kapasitasKg = Math.round(s.luasHa * koperasi.hasilPerHaKg[s.komoditas]);
    const r = perKebun.get(s.kebunId) ?? {
      kebunId: s.kebunId,
      namaKebun: s.namaKebun,
      namaPetani: s.namaPetani,
      komoditas: s.komoditas,
      luasHa: s.luasHa,
      kg: 0,
      kapasitasKg,
      lebih: false,
    };
    r.kg += beratKg;
    r.lebih = r.kg > kapasitasKg;
    perKebun.set(s.kebunId, r);
  }
  return [...perKebun.values()];
}
