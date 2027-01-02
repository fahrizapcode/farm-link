import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/ui";
import { wajibHalaman } from "@/lib/server/akun";
import { store } from "@/lib/server/store";
import { listTim } from "@/lib/server/tim";
import { TimView } from "./tim-view";

export const metadata: Metadata = { title: "Tim & peran" };

export default function TimPage() {
  return (
    <>
      <PageHeader eyebrow="F1" title="Tim dan peran" desc="Setiap peran hanya bisa membuka halaman sesuai perannya." />
      <Suspense fallback={<p className="text-sm text-muted">Memuat tim…</p>}>
        <Tim />
      </Suspense>
    </>
  );
}

async function Tim() {
  const akun = await wajibHalaman("/koperasi/tim");
  return <TimView tim={listTim(await store())} sayaId={akun.id} />;
}
