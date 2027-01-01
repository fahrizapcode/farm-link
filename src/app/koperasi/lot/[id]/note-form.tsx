"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { PillButton, inputClass } from "@/components/ui";
import { sendJson } from "@/lib/send-json";

export function NoteForm({ lotId }: { lotId: string }) {
  const router = useRouter();
  const [catatan, setCatatan] = useState("");
  const [error, setError] = useState("");
  const [sibuk, mulai] = useTransition();

  const simpan = () =>
    mulai(async () => {
      setError("");
      try {
        await sendJson(`/api/lots/${encodeURIComponent(lotId)}`, { catatan }, "PATCH");
        router.refresh();
      } catch (e) {
        setError((e as Error).message);
      }
    });

  return (
    <>
      <textarea
        className={`${inputClass} mt-3`}
        rows={2}
        value={catatan}
        onChange={(e) => setCatatan(e.target.value)}
        aria-label="Catatan pengelola"
        placeholder="Contoh: kebun baru diukur ulang, luas sebenarnya 5,8 ha; menunggu versi geometri baru."
      />
      {error && (
        <p role="alert" className="mt-2 text-sm text-bad">
          {error}
        </p>
      )}
      <div className="mt-3 flex justify-end">
        <PillButton variant="dark" arrow onClick={simpan} disabled={sibuk}>
          {sibuk ? "Menyimpan…" : "Simpan catatan"}
        </PillButton>
      </div>
    </>
  );
}
