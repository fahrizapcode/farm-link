"use client";

import { useState } from "react";
import { ChevronDown, LogOut } from "lucide-react";
import { bukaSesi } from "@/lib/buka-sesi";
import { LABEL_PERAN, type Peran } from "@/lib/peran";
import { cx } from "./ui";

export function TombolKeluar({ className }: { className?: string }) {
  const [sibuk, setSibuk] = useState(false);
  const [gagal, setGagal] = useState(false);

  const keluar = async () => {
    setSibuk(true);
    setGagal(false);
    try {
      await bukaSesi("/api/auth/keluar");
    } catch {
      setGagal(true);
      setSibuk(false);
    }
  };

  return (
    <>
      {gagal && (
        <span role="alert" className="text-xs">
          Gagal keluar, coba lagi
        </span>
      )}
      <button type="button" onClick={keluar} disabled={sibuk} aria-label="Keluar" title="Keluar" className={className}>
        <LogOut className="size-4" />
      </button>
    </>
  );
}

export function GantiPeran({ peran, keAtas }: { peran: Peran; keAtas?: boolean }) {
  const [buka, setBuka] = useState(false);
  const [pesan, setPesan] = useState("");

  const pilih = async (p: Peran) => {
    setPesan("Mengganti peran…");
    try {
      await bukaSesi("/api/auth/demo", { peran: p });
    } catch (e) {
      setPesan((e as Error).message);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setBuka((v) => !v)}
        aria-expanded={buka}
        className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-3.5 py-1.5 text-xs"
      >
        <span className="text-muted">Demo sebagai:</span>
        <span className="font-medium">{LABEL_PERAN[peran]}</span>
        <ChevronDown className="size-3.5" />
      </button>
      {buka && (
        <div
          className={cx(
            "absolute left-0 z-50 w-64 overflow-hidden rounded-2xl border border-line bg-paper py-1.5 shadow-xl shadow-ink/5",
            keAtas ? "bottom-full mb-2 lg:bottom-auto lg:top-full lg:mb-0 lg:mt-2" : "top-full mt-2",
          )}
        >
          {(Object.keys(LABEL_PERAN) as Peran[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => pilih(p)}
              className={cx("block w-full px-4 py-2 text-left text-sm hover:bg-cream", p === peran && "font-medium")}
            >
              {LABEL_PERAN[p]}
            </button>
          ))}
          {pesan && (
            <p role="status" className="px-4 py-2 text-xs text-muted">
              {pesan}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
