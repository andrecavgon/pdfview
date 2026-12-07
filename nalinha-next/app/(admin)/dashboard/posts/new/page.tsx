import type { Metadata } from "next";
import { exigirEditor } from "@/lib/auth";
import { PostForm } from "@/components/admin/PostForm";

export const metadata: Metadata = { title: "Novo Artigo" };
export const dynamic = "force-dynamic";

export default async function NovoArtigoPage() {
  await exigirEditor();
  return (
    <>
      <div className="adm-cab"><h1>Novo Artigo</h1></div>
      <PostForm />
    </>
  );
}
