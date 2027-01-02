import { AppShell } from "@/components/app-shell";
import { KartuAkun, MenuAdmin, PeranAktif } from "@/components/akun";

export default function KoperasiLayout({ children }: LayoutProps<"/koperasi">) {
  return (
    <AppShell
      area="koperasi"
      menuAdmin={<MenuAdmin />}
      kartuAkun={<KartuAkun />}
      peranAktif={<PeranAktif />}
    >
      {children}
    </AppShell>
  );
}
