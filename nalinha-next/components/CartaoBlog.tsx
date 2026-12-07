import Link from "next/link";
import { formatarData } from "@/lib/blog";
import type { ResumoPost } from "@/lib/blog-publico";

export function CartaoBlog({ post }: { post: ResumoPost }) {
  return (
    <article className={"blog-cartao" + (post.card_variant ? " " + post.card_variant : "")}>
      <p className="tg">{post.category ?? "Blogue"}</p>
      <h3 className="tt">{post.title}</h3>
      {post.subtitle && <p className="st">{post.subtitle}</p>}
      <p className="dt">
        {post.author_name ? post.author_name + " · " : ""}
        {formatarData(post.published_at)}
      </p>
      <Link className="card-link" href={`/blog/${post.id}/`} aria-label={"Ler o artigo: " + post.title}></Link>
    </article>
  );
}
