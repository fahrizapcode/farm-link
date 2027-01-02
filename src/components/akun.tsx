import { Suspense } from "react";
import { LABEL_PERAN } from "@/lib/peran";
import { akunSaatIni } from "@/lib/server/akun";
import { demoAktif } from "@/lib/server/masuk";
import { GantiPeran, TombolKeluar } from "./akun-aksi";
import { MenuTim } from "./app-shell";

export const KartuAkun = () => (
  <Suspense fallback={<div className="h-[69px] border-t border-white/10" />}>
    <IsiKartu />
  </Suspense>
);

async function IsiKartu() {
  const akun = await akunSaatIni();
  if (!akun) return null;
  return (
    <div className="flex items-center gap-3 border-t border-white/10 px-5 py-4">
      <div className="grid size-9 shrink-0 place-items-center rounded-full bg-lime text-sm font-semibold text-forest-900">
        {akun.nama.split(" ").map((s) => s[0]).slice(0, 2).join("")}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm">{akun.nama}</p>
        <p className="truncate text-xs text-white/50">{LABEL_PERAN[akun.peran]}</p>
      </div>
      <TombolKeluar className="text-white/50 hover:text-white" />
    </div>
  );
}

export const MenuAdmin = () => (
  <Suspense>
    <IsiMenuAdmin />
  </Suspense>
);

async function IsiMenuAdmin() {
  return (await akunSaatIni())?.peran === "admin" ? <MenuTim /> : null;
}

/** Nama peran; di mode demo sekaligus tombol untuk pindah ke akun contoh lain. */
export const PeranAktif = () => (
  <Suspense>
    <IsiPeran />
  </Suspense>
);

async function IsiPeran() {
  const akun = await akunSaatIni();
  if (!akun) return null;
  if (demoAktif()) return <GantiPeran peran={akun.peran} />;
  return (
    <span className="rounded-full border border-line bg-paper px-3.5 py-1.5 text-xs font-medium">{LABEL_PERAN[akun.peran]}</span>
  );
}

export const AkunPonsel = () => (
  <Suspense fallback={<div className="h-9" />}>
    <IsiAkunPonsel />
  </Suspense>
);

async function IsiAkunPonsel() {
  const akun = await akunSaatIni();
  if (!akun) return null;
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      {demoAktif() && <GantiPeran peran={akun.peran} keAtas />}
      <span className="text-muted">{akun.nama}</span>
      <TombolKeluar className="text-muted hover:text-ink" />
    </div>
  );
}
