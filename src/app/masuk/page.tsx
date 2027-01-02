import type { Metadata } from "next";
import { io } from "next/cache";
import { Suspense } from "react";
import { demoAktif } from "@/lib/server/masuk";
import { DemoRoles } from "./demo-roles";
import { LoginView } from "./login-view";

export const metadata: Metadata = { title: "Masuk" };

export default function MasukPage() {
  return (
    <LoginView
      demo={
        <Suspense>
          <Demo />
        </Suspense>
      }
    />
  );
}

async function Demo() {
  await io(); // Baca DEMO_LOGIN saat server berjalan, bukan saat build.
  return demoAktif() ? <DemoRoles /> : null;
}
