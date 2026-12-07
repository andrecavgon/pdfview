import type { MetadataRoute } from "next";
import { ARTIGOS, SECOES } from "@/lib/dados";
import { listarPublicados } from "@/lib/blog-publico";
import { GENEROS, getLivros } from "@/lib/livros";

export const revalidate = 3600;
const SITE = process.env.SITE_URL || "https://example.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const livros = await getLivros();
  const { posts } = await listarPublicados();
  const rotas = [
    "/", "/livros/", "/blog/",
    ...GENEROS.map((g) => `/livros/tema/${g.g}/`),
    ...livros.map((l) => `/livros/${l.slug}/`),
    ...Object.keys(ARTIGOS).map((id) => `/artigo/${id}/`),
    ...Object.keys(SECOES).map((k) => `/secao/${k}/`),
    ...posts.map((p) => `/blog/${p.id}/`),
  ];
  return rotas.map((r) => ({ url: SITE + r }));
}
