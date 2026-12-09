import Link from "next/link";
import { BookBanners } from "@/components/BookBanners";
import { CartaoBlog } from "@/components/CartaoBlog";
import { HomeBlocos } from "@/components/HomeBlocos";
import { lerSlotsPublicos } from "@/lib/home-publico";
import { listarPublicados } from "@/lib/blog-publico";
import { getLivros } from "@/lib/livros";

// A página inicial refresca-se sozinha (e quando se publica, edita ou apaga um artigo).
export const revalidate = 60;

export default async function Home() {
  const blog = await listarPublicados(4);
  const slots = await lerSlotsPublicos();
  const livros = await getLivros();
  return (
    <>
      <div id="home">
<HomeBlocos slots={slots} />
        {blog.posts.length > 0 && (
          <section className="blog-home" aria-labelledby="blog-t">
            <h2 className="sec-titulo" id="blog-t"><Link className="sec-link" href="/blog/">Blogue</Link></h2>
            <div className="blog-cartoes">
              {blog.posts.map((p) => <CartaoBlog key={p.id} post={p} />)}
            </div>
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
