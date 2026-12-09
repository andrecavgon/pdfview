import Link from "next/link";
import { BookBanners } from "@/components/BookBanners";
import { CartaoBlog } from "@/components/CartaoBlog";
import { CartaoHome } from "@/components/CartaoHome";
import { SLOT_POR_CHAVE } from "@/lib/home";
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
<section className="grid hero">
      <CartaoHome def={SLOT_POR_CHAVE["destaque-1"]} linha={slots["destaque-1"]} />
      <CartaoHome def={SLOT_POR_CHAVE["destaque-2"]} linha={slots["destaque-2"]} />
    </section>

    <section className="grid row2">
      <CartaoHome def={SLOT_POR_CHAVE["cartao-1"]} linha={slots["cartao-1"]} />
      <CartaoHome def={SLOT_POR_CHAVE["cartao-2"]} linha={slots["cartao-2"]} />
      <CartaoHome def={SLOT_POR_CHAVE["cartao-3"]} linha={slots["cartao-3"]} />
    </section>

    <section className="grid row3">
      <CartaoHome def={SLOT_POR_CHAVE["faixa-esquerda"]} linha={slots["faixa-esquerda"]} />
      <CartaoHome def={SLOT_POR_CHAVE["faixa-direita"]} linha={slots["faixa-direita"]} />
    </section>

    <section className="emais">
      <div className="head">E mais...</div>
      <div className="thumbs">
        {["emais-1", "emais-2", "emais-3", "emais-4"].map((k) => (
          <CartaoHome key={k} def={SLOT_POR_CHAVE[k]} linha={slots[k]} />
        ))}
      </div>
    </section>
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
