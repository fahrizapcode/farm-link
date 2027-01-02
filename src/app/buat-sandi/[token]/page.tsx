import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Logo, PillLink } from "@/components/ui";
import { LABEL_PERAN } from "@/lib/peran";
import { store } from "@/lib/server/store";
import { bacaTautan } from "@/lib/server/tim";
import { SandiForm } from "./sandi-form";

// Token ada di URL, jadi jangan bocorkan lewat Referer atau mesin pencari.
export const metadata: Metadata = { title: "Buat kata sandi", referrer: "no-referrer", robots: { index: false } };

export default function BuatSandiPage({ params }: PageProps<"/buat-sandi/[token]">) {
  return (
    <div className="page-enter min-h-screen px-5 py-6">
      <Link href="/">
        <Logo />
      </Link>
      <main className="mx-auto mt-16 max-w-md rounded-[var(--radius-card)] border border-line bg-paper p-6 sm:p-8">
        <Suspense fallback={<p className="text-sm text-muted">Memeriksa tautan…</p>}>
          <Isi params={params} />
        </Suspense>
      </main>
    </div>
  );
}

async function Isi({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const akun = bacaTautan(await store(), token);
  if (!akun) {
    return (
      <>
        <h1 className="text-[28px] leading-tight tracking-tight">Tautan tidak berlaku</h1>
        <p className="mb-6 mt-2 text-sm text-muted">
          Tautan ini sudah dipakai atau kedaluwarsa. Minta tautan baru ke admin koperasi.
        </p>
        <PillLink href="/masuk">Ke halaman masuk</PillLink>
      </>
    );
  }
  return (
    <>
      <h1 className="text-[28px] leading-tight tracking-tight">Halo, {akun.nama}</h1>
      <p className="mt-2 text-sm text-muted">
        Buat kata sandi untuk akun {LABEL_PERAN[akun.peran]}. Nanti masuk memakai{" "}
        <b className="font-medium text-ink">{akun.kontak}</b>.
      </p>
      <SandiForm token={token} kontak={akun.kontak} />
    </>
  );
}
