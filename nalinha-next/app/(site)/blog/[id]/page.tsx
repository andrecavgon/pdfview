import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CorpoArtigo } from "@/components/CorpoArtigo";
import { lerPublicado } from "@/lib/blog-publico";
import { formatarData, urlImagem } from "@/lib/blog";

export const revalidate = 60;
// Sem páginas geradas no build: cada artigo é gerado no primeiro acesso e fica em cache até ser publicado, editado ou apagado.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const { post } = await lerPublicado(id);
  return post
    ? {
        title: post.title,
        description: post.subtitle ?? undefined,
        openGraph: { title: post.title, description: post.subtitle ?? undefined, type: "article", images: urlImagem(post.image_path) ? [urlImagem(post.image_path) as string] : undefined },
      }
    : {};
}

export default async function BlogPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { post, erro } = await lerPublicado(id);
  // Falha de ligação: o error.tsx mostra a mensagem. ID inválido, inexistente ou rascunho: 404.
  if (erro) throw new Error("Falha ao carregar o artigo");
  if (!post) notFound();
  return (
    <article className="artigo" aria-labelledby="art-t">
      <Link className="art-voltar" href="/blog/">← Voltar ao blogue</Link>
      <p className="art-tag">{post.category ?? "Blogue"}</p>
      <h1 id="art-t">{post.title}</h1>
      {post.subtitle && <p className="art-sub">{post.subtitle}</p>}
      <p className="art-meta">Por {post.author_name || "Redação Na Linha"} · {formatarData(post.published_at)}</p>
      {urlImagem(post.image_path) && (
        <figure className="art-fig">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={urlImagem(post.image_path) as string} alt="" className="blog-img" />
        </figure>
      )}
      <CorpoArtigo texto={post.body} />
      {post.tags.length > 0 && <p className="art-tags">{post.tags.map((t) => "#" + t).join("  ")}</p>}
    </article>
  );
}
