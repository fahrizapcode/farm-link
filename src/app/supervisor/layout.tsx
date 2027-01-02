import { AppShell } from "@/components/app-shell";
import { KartuAkun, PeranAktif } from "@/components/akun";

export default function SupervisorLayout({ children }: LayoutProps<"/supervisor">) {
  return (
    <AppShell area="supervisor" kartuAkun={<KartuAkun />} peranAktif={<PeranAktif />}>
      {children}
    </AppShell>
  );
}
