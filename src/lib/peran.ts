/** Peran akun dan halaman yang boleh dibukanya. Aman dipakai di browser. */
export const LABEL_PERAN = {
  admin: "Admin koperasi",
  "staf-ekspor": "Staf ekspor",
  enumerator: "Enumerator",
  pengepul: "Pengepul",
  supervisor: "Supervisor",
  qc: "Peninjau QC",
} as const;

export type Peran = keyof typeof LABEL_PERAN;

/** Peran yang dikelola admin koperasi. Supervisor dan QC adalah staf FarmLink. */
export const PERAN_KOPERASI = ["admin", "staf-ekspor", "enumerator", "pengepul"] as const satisfies Peran[];

export const PENGELOLA_LOT = ["admin", "staf-ekspor"] as const satisfies Peran[];

export const BERANDA: Record<Peran, string> = {
  admin: "/koperasi",
  "staf-ekspor": "/koperasi",
  enumerator: "/lapangan",
  pengepul: "/pengepul",
  supervisor: "/supervisor",
  qc: "/qc",
};

const KHUSUS_ADMIN = ["/koperasi/tim"];

const didalam = (path: string, induk: string) => path === induk || path.startsWith(`${induk}/`);

export function bolehBuka(peran: Peran, path: string): boolean {
  if (peran !== "admin" && KHUSUS_ADMIN.some((p) => didalam(path, p))) return false;
  return didalam(path, BERANDA[peran]);
}

/** Halaman tujuan setelah masuk. `next` dari URL hanya dipakai kalau memang boleh dibuka peran ini. */
export function tujuanSetelahMasuk(peran: Peran, next: unknown): string {
  if (typeof next !== "string" || !next.startsWith("/")) return BERANDA[peran];
  // Selesaikan "..", "//", dan "\" dulu, supaya tidak bisa keluar dari situs atau dari area peran.
  const url = URL.canParse(next, "http://x") ? new URL(next, "http://x") : null;
  if (!url || url.origin !== "http://x" || !bolehBuka(peran, url.pathname)) return BERANDA[peran];
  return url.pathname + url.search;
}
