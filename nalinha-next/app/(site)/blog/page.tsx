import type { Metadata } from "next";
import Link from "next/link";
import { CartaoBlog } from "@/components/CartaoBlog";
import { listarPublicados } from "@/lib/blog-publico";

export const revalidate = 60;
export const metadata: Metadata = { title: "Blogue", description: "Artigos do blogue Na Linha." };

export default async function BlogPage() {
  const { posts, erro } = await listarPublicados();
  return (
    <section className="artigo secao blog-lista" aria-labelledby="blog-h">
      <Link className="art-voltar" href="/">← Voltar</Link>
      <p className="art-tag">Na Linha</p>
      <h1 id="blog-h">Blogue</h1>
      {erro ? (
        <p className="sec-vazio" role="alert">Não foi possível carregar os artigos. Tenta outra vez dentro de instantes.</p>
      ) : posts.length === 0 ? (
        <p className="sec-vazio">Ainda não há artigos publicados.</p>
      ) : (
        <div className="blog-cartoes">
          {posts.map((p) => <CartaoBlog key={p.id} post={p} />)}
        </div>
      )}
    </section>
  );
}
