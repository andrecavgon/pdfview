import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { obterEditor } from "@/lib/auth";
import { variaveisEmFalta } from "@/lib/supabase/config";
import { FormLogin } from "@/components/admin/FormLogin";

export const metadata: Metadata = { title: "Entrar" };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await obterEditor()) redirect("/dashboard/");
  const falta = variaveisEmFalta();
  return (
    <main className="adm-login">
      <div className="adm-login-cx">
        <h1 className="adm-logo">Na Linha</h1>
        <p className="adm-sub">Área privada</p>
        {falta.length > 0 && (
          <p className="adm-aviso" role="status">
            Configuração em falta no servidor: {falta.join(", ")}. Preenche o ficheiro .env e reinicia o servidor.
          </p>
        )}
        <FormLogin />
      </div>
    </main>
  );
}
