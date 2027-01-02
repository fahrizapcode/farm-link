"use client";

import Link from "next/link";
import { useState, type ReactNode, type SubmitEvent } from "react";
import { ImageSlot } from "@/components/image-slot";
import { LangSwitch } from "@/components/lang-switch";
import { ArrowDot, Field, Logo, PillButton, inputClass } from "@/components/ui";
import { bukaSesi } from "@/lib/buka-sesi";
import { useLang } from "@/lib/i18n";
import { KirimError } from "@/lib/send-json";

export function LoginView({ demo }: { demo: ReactNode }) {
  const { t } = useLang();
  const l = t.login;
  const [error, setError] = useState<"errInput" | "errWrong" | "errLimit" | "errOther" | null>(null);
  const [sibuk, setSibuk] = useState(false);

  const masuk = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setSibuk(true);
    setError(null);
    try {
      await bukaSesi("/api/auth/masuk", { kontak: f.get("kontak"), sandi: f.get("sandi"), ingat: f.has("ingat") });
    } catch (err) {
      const status = err instanceof KirimError ? err.status : 0;
      setError(status === 400 ? "errInput" : status === 401 ? "errWrong" : status === 429 ? "errLimit" : "errOther");
      setSibuk(false);
    }
  };

  return (
    <div className="page-enter grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-5 py-6 sm:px-12">
        <div className="flex items-center justify-between">
          <Link href="/">
            <Logo />
          </Link>
          <LangSwitch />
        </div>
        <div className="mx-auto my-auto w-full max-w-md py-12">
          <h1 className="text-[36px] leading-tight tracking-tight">{l.title}</h1>
          <p className="mt-2 text-sm text-muted">{l.subtitle}</p>

          <form onSubmit={masuk} className="mt-8 space-y-4" noValidate>
            <Field label={l.email}>
              <input className={inputClass} name="kontak" autoComplete="username" placeholder={l.emailPh} />
            </Field>
            <Field label={l.password}>
              <input className={inputClass} name="sandi" type="password" autoComplete="current-password" placeholder="••••••••" />
            </Field>
            <label className="flex items-center gap-2 text-sm text-muted">
              <input type="checkbox" name="ingat" className="accent-forest-700" /> {l.remember}
            </label>
            {error && (
              <p role="alert" className="text-sm text-bad">
                {l[error]}
              </p>
            )}
            <PillButton type="submit" arrow disabled={sibuk} className="w-full justify-between">
              {sibuk ? l.busy : l.submit}
            </PillButton>
            <p className="text-xs text-muted">{l.forgot}</p>
          </form>

          {demo}

          <p className="mt-8 text-sm text-muted">
            {l.noAccount}{" "}
            <Link href="/daftar" className="font-medium text-forest-700 hover:underline">
              {l.register}
            </Link>
          </p>
        </div>
      </div>

      <div className="relative hidden p-3 lg:block">
        <div className="relative h-full overflow-hidden rounded-[28px] bg-forest-900">
          <ImageSlot name="masuk-kebun-gayo.jpg" alt={l.imgAlt} rounded="" className="absolute inset-0" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950/85 via-transparent to-transparent" />
          <div className="absolute inset-x-10 bottom-10 text-white">
            <p className="max-w-md text-[28px] leading-snug tracking-tight">{l.sideQuote}</p>
            <div className="mt-6 inline-flex items-center gap-3 rounded-full bg-white/10 py-1.5 pl-4 pr-1.5 text-sm backdrop-blur">
              {l.sideBadge}
              <ArrowDot size="sm" tone="lime" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
