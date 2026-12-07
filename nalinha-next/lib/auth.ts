import { redirect } from "next/navigation";
import { supabaseConfigurado } from "./supabase/config";
import { criarClienteServidor } from "./supabase/server";

export type Editor = { id: string; email: string | null };

/**
 * Verifica no servidor, com getClaims(), se há sessão válida e se o "sub" é o do editor autorizado
 * (BLOG_EDITOR_USER_ID). Devolve null para visitantes, para outras contas e para configuração em falta.
 */
export async function obterEditor(): Promise<Editor | null> {
  const editorId = process.env.BLOG_EDITOR_USER_ID;
  if (!supabaseConfigurado() || !editorId) return null;
  const supabase = await criarClienteServidor();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) return null;
  if (data.claims.sub !== editorId) return null;
  const email = typeof data.claims.email === "string" ? data.claims.email : null;
  return { id: data.claims.sub, email };
}

/** Para páginas privadas: sem editor autorizado, vai para /login. */
export async function exigirEditor(): Promise<Editor> {
  const editor = await obterEditor();
  if (!editor) redirect("/login/");
  return editor;
}
