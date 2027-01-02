import { NextResponse, type NextRequest } from "next/server";
import { BERANDA, bolehBuka } from "@/lib/peran";
import { COOKIE_SESI } from "@/lib/server/cookie-sesi";
import { bacaSesi } from "@/lib/server/sesi";
import { storeLangsung } from "@/lib/server/store";

/** Pintu depan halaman internal. Halaman dan API yang memuat data tetap memeriksa ulang sendiri. */
export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const akun = bacaSesi(storeLangsung(), req.cookies.get(COOKIE_SESI)?.value);
  if (!akun) {
    const url = new URL("/masuk", req.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  if (!bolehBuka(akun.peran, pathname)) return NextResponse.redirect(new URL(BERANDA[akun.peran], req.url));
  return NextResponse.next();
}

export const config = {
  matcher: ["/koperasi/:path*", "/lapangan/:path*", "/pengepul/:path*", "/supervisor/:path*", "/qc/:path*"],
};
