"use client";

import { useState, type SubmitEvent } from "react";
import { Field, PillButton, inputClass } from "@/components/ui";
import { bukaSesi } from "@/lib/buka-sesi";

export function SandiForm({ token, kontak }: { token: string; kontak: string }) {
  const [error, setError] = useState("");
  const [sibuk, setSibuk] = useState(false);

  const simpan = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get("sandi") !== f.get("ulang")) return setError("Kedua kata sandi belum sama.");
    setError("");
    setSibuk(true);
    try {
      await bukaSesi("/api/buat-sandi", { token, sandi: f.get("sandi") });
    } catch (err) {
      setError((err as Error).message);
      setSibuk(false);
    }
  };

  return (
    <form onSubmit={simpan} className="mt-6 space-y-4">
      {/* Supaya pengelola sandi di browser menyimpan akun yang benar. */}
      <input type="text" name="username" autoComplete="username" value={kontak} readOnly hidden />
      <Field label="Kata sandi" hint="Minimal 10 karakter.">
        <input className={inputClass} name="sandi" type="password" autoComplete="new-password" minLength={10} required />
      </Field>
      <Field label="Ulangi kata sandi">
        <input className={inputClass} name="ulang" type="password" autoComplete="new-password" required />
      </Field>
      {error && (
        <p role="alert" className="text-sm text-bad">
          {error}
        </p>
      )}
      <PillButton type="submit" arrow disabled={sibuk} className="w-full justify-between">
        {sibuk ? "Menyimpan…" : "Simpan dan masuk"}
      </PillButton>
    </form>
  );
}
