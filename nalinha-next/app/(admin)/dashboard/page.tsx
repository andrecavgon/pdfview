import type { Metadata } from "next";
import Link from "next/link";
import { exigirEditor } from "@/lib/auth";
import { COLUNAS_LISTA, faltaColunaImagem, formatarData, mensagemErroBD, semImagem, type Post } from "@/lib/blog";
import { criarClienteServidor } from "@/lib/supabase/server";
import { BotaoApagar } from "@/components/admin/BotaoApagar";

export const metadata: Metadata = { title: "Todos os artigos" };
export const dynamic = "force-dynamic";

type Linha = Omit<Post, "body">;

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ apagado?: string }> }) {
  await exigirEditor();
  const { apagado } = await searchParams;
  const supabase = await criarClienteServidor();
  let { data, error } = await supabase.from("blog_posts").select(COLUNAS_LISTA);
  if (faltaColunaImagem(error)) ({ data, error } = await supabase.from("blog_posts").select(semImagem(COLUNAS_LISTA)));

  const artigos: Linha[] = ((data ?? []) as unknown as Linha[]).slice().sort((a, b) => {
    const da = new Date(a.published_at ?? a.created_at).getTime();
    const db = new Date(b.published_at ?? b.created_at).getTime();
    return db - da;
  });

  return (
    <>
      <div className="adm-cab">
        <h1>Todos os artigos</h1>
        <Link href="/dashboard/posts/new/" className="adm-btn">Novo Artigo</Link>
      </div>
      {apagado && <p className="adm-ok" role="status">Artigo apagado.</p>}
      {error ? (
        <p className="adm-erro" role="alert">{mensagemErroBD(error)}</p>
      ) : artigos.length === 0 ? (
        <p className="adm-vazio">Ainda não há artigos. Carrega em Novo Artigo para escrever o primeiro.</p>
      ) : (
        <ul className="adm-lista">
          {artigos.map((a) => {
            const publicado = Boolean(a.published_at);
            return (
              <li key={a.id}>
                <div className="adm-linha-info">
                  <strong>{a.title}</strong>
                  <span className="adm-meta">
                    {a.category ?? "Sem rubrica"} ·{" "}
                    <span className={"adm-estado " + (publicado ? "pub" : "rasc")}>{publicado ? "Publicado" : "Rascunho"}</span> ·{" "}
                    {publicado ? "Publicado em " + formatarData(a.published_at) : "Criado em " + formatarData(a.created_at)}
                  </span>
                </div>
                <div className="adm-linha-acoes">
                  <Link href={`/dashboard/posts/${a.id}/edit/`} className="adm-btn adm-btn-claro">Editar</Link>
                  {publicado && <Link href={`/blog/${a.id}/`} className="adm-btn adm-btn-claro">Ver no site</Link>}
                  <BotaoApagar id={a.id} titulo={a.title} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
