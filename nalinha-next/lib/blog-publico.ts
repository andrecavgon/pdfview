import { COLUNAS_COMPLETAS, COLUNAS_LISTA, lerId, type Post } from "./blog";
import { supabaseConfigurado } from "./supabase/config";
import { criarClientePublico } from "./supabase/publico";

export type ResumoPost = Omit<Post, "body">;

/** Artigos publicados, do mais recente para o mais antigo. Sem sessão: a RLS só deixa ver os publicados. */
export async function listarPublicados(limite?: number): Promise<{ posts: ResumoPost[]; erro: boolean }> {
  if (!supabaseConfigurado()) return { posts: [], erro: false };
  try {
    let q = criarClientePublico()
      .from("blog_posts")
      .select(COLUNAS_LISTA)
      .not("published_at", "is", null)
      .order("published_at", { ascending: false });
    if (limite) q = q.limit(limite);
    const { data, error } = await q;
    if (error) return { posts: [], erro: true };
    return { posts: (data ?? []) as ResumoPost[], erro: false };
  } catch {
    return { posts: [], erro: true };
  }
}

/** Um artigo publicado. `post: null` com `erro: false` significa que não existe (ou é rascunho). */
export async function lerPublicado(idTexto: string): Promise<{ post: Post | null; erro: boolean }> {
  const id = lerId(idTexto);
  if (id === null || !supabaseConfigurado()) return { post: null, erro: false };
  try {
    const { data, error } = await criarClientePublico()
      .from("blog_posts")
      .select(COLUNAS_COMPLETAS)
      .eq("id", id)
      .not("published_at", "is", null)
      .maybeSingle();
    if (error) return { post: null, erro: true };
    return { post: (data as Post | null) ?? null, erro: false };
  } catch {
    return { post: null, erro: true };
  }
}
