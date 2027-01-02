import { AppShell } from "@/components/app-shell";
import { KartuAkun, PeranAktif } from "@/components/akun";

export default function QcLayout({ children }: LayoutProps<"/qc">) {
  return (
    <AppShell area="qc" kartuAkun={<KartuAkun />} peranAktif={<PeranAktif />}>
      {children}
    </AppShell>
  );
}
