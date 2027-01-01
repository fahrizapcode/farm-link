"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { PillButton } from "@/components/ui";
import { sendJson } from "@/lib/send-json";

export function AnchorButton({ lotId, menunggu }: { lotId: string; menunggu: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [sibuk, mulai] = useTransition();

  const catat = () =>
    mulai(async () => {
      setError("");
      try {
        await sendJson(`/api/lots/${encodeURIComponent(lotId)}/anchor`, {});
        router.refresh();
      } catch (e) {
        setError((e as Error).message);
      }
    });

  return (
    <div>
      <PillButton variant="dark" arrow onClick={catat} disabled={sibuk}>
        {sibuk ? "Memproses…" : menunggu ? "Periksa status" : "Catat ke Stellar"}
      </PillButton>
      {error && (
        <p role="alert" className="mt-2 text-sm text-bad">
          {error}
        </p>
      )}
    </div>
  );
}
