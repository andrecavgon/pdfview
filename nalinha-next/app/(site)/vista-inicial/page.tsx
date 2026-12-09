import type { Metadata } from "next";
import Link from "next/link";
import { BookBanners } from "@/components/BookBanners";
import { CartaoBlog } from "@/components/CartaoBlog";
import { HomeBlocos } from "@/components/HomeBlocos";
import { exigirEditor } from "@/lib/auth";
import { listarPublicados } from "@/lib/blog-publico";
import { lerSlotsPublicos } from "@/lib/home-publico";
import { getLivros } from "@/lib/livros";

// Página inicial completa, só para o editor, mostrada dentro do editor. Cada espaço abre o seu formulário.
export const metadata: Metadata = { title: "Vista da página inicial", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function VistaInicial() {
  await exigirEditor();
  const [blog, slots, livros] = await Promise.all([listarPublicados(4), lerSlotsPublicos(), getLivros()]);
  return (
    <>
      <style>{"header,footer,nav,.blog-home a,.row5 a{pointer-events:none}"}</style>
      <div id="home">
        <HomeBlocos slots={slots} editar />
        {blog.posts.length > 0 && (
          <section className="blog-home" aria-labelledby="blog-t">
            <h2 className="sec-titulo" id="blog-t"><Link className="sec-link" href="/blog/">Blogue</Link></h2>
            <div className="blog-cartoes">{blog.posts.map((p) => <CartaoBlog key={p.id} post={p} />)}</div>
          </section>
        )}
        <section className="grid row5">
          <h2 className="sec-titulo" id="lb-t"><Link className="sec-link" href="/livros/">Livros</Link></h2>
          <BookBanners livros={livros} />
        </section>
      </div>
    </>
  );
}
