import type { Metadata } from "next";
import { exigirEditor } from "@/lib/auth";
import { FormPalavraPasse } from "@/components/admin/FormPalavraPasse";

export const metadata: Metadata = { title: "Definições" };
export const dynamic = "force-dynamic";

export default async function DefinicoesPage() {
  const editor = await exigirEditor();
  return (
    <>
      <div className="adm-cab"><h1>Definições</h1></div>
      <p className="adm-conta-linha">Conta: <strong>{editor.email ?? "sem e-mail"}</strong></p>
      <h2 className="adm-h2">Alterar palavra-passe</h2>
      <FormPalavraPasse />
    </>
  );
}
