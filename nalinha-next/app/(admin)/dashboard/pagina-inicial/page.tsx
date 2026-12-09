import type { Metadata } from "next";
import Link from "next/link";
import { exigirEditor } from "@/lib/auth";
import { VistaInicial } from "@/components/admin/VistaInicial";

export const metadata: Metadata = { title: "Página inicial" };
export const dynamic = "force-dynamic";

export default async function PaginaInicial() {
  await exigirEditor();
  return (
    <>
      <div className="adm-cab">
        <h1>Página inicial</h1>
        <Link href="/" className="adm-btn adm-btn-claro" target="_blank">Ver o site</Link>
      </div>
      <p className="adm-nota">Esta é a página inicial. <strong>Clica num cartão</strong> para editar o seu conteúdo (rubrica, título, texto, imagem, ligação e cor). O cabeçalho, os menus, o rodapé e o tamanho dos cartões não se alteram.</p>
      <VistaInicial />
    </>
  );
}
