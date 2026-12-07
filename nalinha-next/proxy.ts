import { NextResponse, type NextRequest } from "next/server";
import { renovarSessao } from "@/lib/supabase/proxy";

/** Só corre na área privada e no início de sessão; as páginas públicas ficam em cache. */
export async function proxy(request: NextRequest) {
  const { resposta, comSessao } = await renovarSessao(request);
  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/dashboard") && !comSessao) {
    const url = request.nextUrl.clone();
    url.pathname = "/login/";
    url.search = "";
    const redirecionar = NextResponse.redirect(url);
    resposta.cookies.getAll().forEach((c) => redirecionar.cookies.set(c));
    return redirecionar;
  }
  return resposta;
}

export const config = { matcher: ["/dashboard/:path*", "/login/:path*", "/login"] };
