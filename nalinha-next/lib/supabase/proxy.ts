import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, supabaseConfigurado } from "./config";

/**
 * Renova a sessão do Supabase (cookies) antes de a página ser desenhada.
 * Devolve a resposta com os cookies atualizados e se há sessão válida.
 * A autorização verdadeira (quem é o editor) continua a ser verificada no servidor em cada página e operação.
 */
export async function renovarSessao(request: NextRequest) {
  let resposta = NextResponse.next({ request });
  if (!supabaseConfigurado()) return { resposta, comSessao: false };

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(lista) {
        lista.forEach(({ name, value }) => request.cookies.set(name, value));
        resposta = NextResponse.next({ request });
        lista.forEach(({ name, value, options }) => resposta.cookies.set(name, value, options));
      },
    },
  });
  const { data } = await supabase.auth.getClaims();
  return { resposta, comSessao: Boolean(data?.claims) };
}
