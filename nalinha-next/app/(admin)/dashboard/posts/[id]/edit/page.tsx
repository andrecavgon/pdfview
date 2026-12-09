import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { exigirEditor } from "@/lib/auth";
import { COLUNAS_COMPLETAS, faltaColunaImagem, lerId, mensagemErroBD, semImagem, type Post } from "@/lib/blog";
import { criarClienteServidor } from "@/lib/supabase/server";
import { PostForm } from "@/components/admin/PostForm";

export const metadata: Metadata = { title: "Editar artigo" };
export const dynamic = "force-dynamic";

export default async function EditarArtigoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ criado?: string; publicado?: string }>;
}) {
  await exigirEditor();
  const { id: idTexto } = await params;
  const id = lerId(idTexto);
  if (id === null) notFound();
  const { criado, publicado } = await searchParams;

  const supabase = await criarClienteServidor();
  let { data, error } = await supabase.from("blog_posts").select(COLUNAS_COMPLETAS).eq("id", id).maybeSingle();
  if (faltaColunaImagem(error)) ({ data, error } = await supabase.from("blog_posts").select(semImagem(COLUNAS_COMPLETAS)).eq("id", id).maybeSingle());
  if (error) {
    return (
      <>
        <div className="adm-cab"><h1>Editar artigo</h1></div>
        <p className="adm-erro" role="alert">{mensagemErroBD(error)}</p>
      </>
    );
  }
  if (!data) notFound();
  const post = { ...(data as unknown as Post), image_path: (data as { image_path?: string | null }).image_path ?? null } as Post;

  return (
    <>
      <div className="adm-cab"><h1>Editar artigo</h1></div>
      <PostForm
        post={post}
        aviso={publicado ? "Artigo publicado." : criado ? "Rascunho guardado." : undefined}
      />
    </>
  );
}
