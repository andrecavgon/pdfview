import type { Metadata } from "next";
import { exigirEditor } from "@/lib/auth";
import { CHAVE_CATALOGO } from "@/lib/catalogo";
import { supabaseConfigurado } from "@/lib/supabase/config";
import { criarClienteServidor } from "@/lib/supabase/server";
import { getLivros } from "@/lib/livros";
import { FormFolha } from "@/components/admin/FormFolha";
import { FormLivro } from "@/components/admin/FormLivro";
import { folhaLigada } from "@/app/(admin)/actions-livros";
import { SCRIPT_GOOGLE } from "@/lib/folha-script";

export const metadata: Metadata = { title: "Livros (folha Google)" };
export const dynamic = "force-dynamic";

export default async function LivrosAdmin() {
  await exigirEditor();
  let urlAtual = "";
  let aviso = "";
  if (supabaseConfigurado()) {
    const { data, error } = await (await criarClienteServidor()).from("site_settings").select("value").eq("key", CHAVE_CATALOGO).maybeSingle();
    if (error) aviso = "Falta a tabela site_settings no Supabase. Corre o SQL de supabase/home_and_settings.sql para poderes guardar a folha.";
    else urlAtual = (data as { value?: string | null } | null)?.value ?? "";
  }
  const livros = await getLivros();
  const total = livros.length;
  const ligada = await folhaLigada();
  const temas2 = [...new Set(livros.map((l) => l.tema2).filter(Boolean))].sort();
  return (
    <>
      <div className="adm-cab"><h1>Livros (folha Google)</h1></div>
      <p className="adm-nota">Catálogo do site: <strong>{total} livros</strong> · {urlAtual ? "a vir da folha Google" : "a vir do catálogo que acompanha o site"}.</p>
      {aviso && <p className="adm-erro" role="alert">{aviso}</p>}
      <h2 className="adm-h2">Adicionar um livro</h2>
      <FormLivro ligada={ligada} temas2={temas2} codigo={SCRIPT_GOOGLE} />
      <h2 className="adm-h2">Ler o catálogo da folha</h2>
      <FormFolha urlAtual={urlAtual} />
    </>
  );
}
