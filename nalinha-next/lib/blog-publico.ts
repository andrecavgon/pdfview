import { COLUNAS_COMPLETAS, COLUNAS_LISTA, faltaColunaImagem, lerId, semImagem, type Post } from "./blog";
import { supabaseConfigurado } from "./supabase/config";
import { criarClientePublico } from "./supabase/publico";

export type ResumoPost = Omit<Post, "body">;

/** Artigos publicados, do mais recente para o mais antigo. Sem sessão: a RLS só deixa ver os publicados. */
export async function listarPublicados(limite?: number): Promise<{ posts: ResumoPost[]; erro: boolean }> {
  if (!supabaseConfigurado()) return { posts: [], erro: false };
  try {
    const pedir = (colunas: string) => {
      let q = criarClientePublico().from("blog_posts").select(colunas).not("published_at", "is", null).order("published_at", { ascending: false });
      if (limite) q = q.limit(limite);
      return q;
    };
    let { data, error } = await pedir(COLUNAS_LISTA);
    // Sem o SQL das imagens a coluna image_path não existe: o blogue continua a funcionar, só sem imagens.
    if (faltaColunaImagem(error)) ({ data, error } = await pedir(semImagem(COLUNAS_LISTA)));
    if (error) return { posts: [], erro: true };
    return { posts: ((data ?? []) as unknown as ResumoPost[]).map((p) => ({ ...p, image_path: p.image_path ?? null })), erro: false };
  } catch {
    return { posts: [], erro: true };
  }
}

/** Um artigo publicado. `post: null` com `erro: false` significa que não existe (ou é rascunho). */
export async function lerPublicado(idTexto: string): Promise<{ post: Post | null; erro: boolean }> {
  const id = lerId(idTexto);
  if (id === null || !supabaseConfigurado()) return { post: null, erro: false };
  try {
    const pedir = (colunas: string) => criarClientePublico().from("blog_posts").select(colunas).eq("id", id).not("published_at", "is", null).maybeSingle();
    let { data, error } = await pedir(COLUNAS_COMPLETAS);
    if (faltaColunaImagem(error)) ({ data, error } = await pedir(semImagem(COLUNAS_COMPLETAS)));
    if (error) return { post: null, erro: true };
    const post = data as unknown as Post | null;
    return { post: post ? { ...post, image_path: post.image_path ?? null } : null, erro: false };
  } catch {
    return { post: null, erro: true };
  }
}
