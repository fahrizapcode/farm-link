"use client";

import Link from "next/link";
import { useState } from "react";
import { Building2, ClipboardCheck, Globe2, Scale, Smartphone, Sprout } from "lucide-react";
import { bukaSesi } from "@/lib/buka-sesi";
import { useLang } from "@/lib/i18n";
import type { Peran } from "@/lib/peran";

// Urutannya sama dengan teks login.roles di kamus.
const roles: { peran: Peran | null; icon: typeof Globe2 }[] = [
  { peran: "admin", icon: Building2 },
  { peran: "enumerator", icon: Smartphone },
  { peran: "pengepul", icon: Scale },
  { peran: "supervisor", icon: Sprout },
  { peran: "qc", icon: ClipboardCheck },
  { peran: null, icon: Globe2 },
];

const kartu =
  "group flex items-start gap-3 rounded-2xl border border-line bg-paper p-3 text-left transition-colors hover:border-forest-700/40 disabled:opacity-50";

export function DemoRoles() {
  const { t } = useLang();
  const l = t.login;
  const [sibuk, setSibuk] = useState(false);
  const [gagal, setGagal] = useState(false);

  const pilih = async (peran: Peran) => {
    setSibuk(true);
    setGagal(false);
    try {
      await bukaSesi("/api/auth/demo", { peran });
    } catch {
      setGagal(true);
      setSibuk(false);
    }
  };

  return (
    <div className="mt-10">
      <p className="text-xs uppercase tracking-[0.14em] text-muted">{l.demo}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {roles.map(({ peran, icon: Icon }, i) => {
          const isi = (
            <>
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-cream text-forest-700 group-hover:bg-lime">
                <Icon className="size-4" />
              </span>
              <span>
                <span className="block text-sm font-medium">{l.roles[i].title}</span>
                <span className="block text-xs text-muted">{l.roles[i].desc}</span>
              </span>
            </>
          );
          return peran ? (
            <button key={i} type="button" disabled={sibuk} onClick={() => pilih(peran)} className={kartu}>
              {isi}
            </button>
          ) : (
            <Link key={i} href="/verifikasi" className={kartu}>
              {isi}
            </Link>
          );
        })}
      </div>
      {gagal && (
        <p role="alert" className="mt-3 text-sm text-bad">
          {l.errOther}
        </p>
      )}
    </div>
  );
}
