"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { terminarSessao } from "@/app/(admin)/actions";

const ITENS = [
  { href: "/dashboard/", rotulo: "Todos os artigos", ativo: (p: string) => p === "/dashboard/" || p === "/dashboard" || /\/dashboard\/posts\/\d+\/edit/.test(p) },
  { href: "/dashboard/posts/new/", rotulo: "Novo Artigo", ativo: (p: string) => p.startsWith("/dashboard/posts/new") },
  { href: "/dashboard/pagina-inicial/", rotulo: "Página inicial", ativo: (p: string) => p.startsWith("/dashboard/pagina-inicial") },
  { href: "/dashboard/livros/", rotulo: "Livros (folha Google)", ativo: (p: string) => p.startsWith("/dashboard/livros") },
  { href: "/dashboard/settings/", rotulo: "Definições", ativo: (p: string) => p.startsWith("/dashboard/settings") },
];

export function DashNav({ email }: { email: string | null }) {
  const pathname = usePathname() ?? "";
  const [aberto, setAberto] = useState(false);
  return (
    <aside className={"adm-lado" + (aberto ? " aberto" : "")}>
      <div className="adm-topo">
        <Link href="/dashboard/" className="adm-logo">Na Linha</Link>
        <button type="button" className="adm-menu-btn" aria-expanded={aberto} aria-controls="adm-nav" onClick={() => setAberto((a) => !a)}>
          {aberto ? "Fechar" : "Menu"}
        </button>
      </div>
      <nav id="adm-nav" aria-label="Área privada">
        {ITENS.map((i) => (
          <Link key={i.href} href={i.href} className={i.ativo(pathname) ? "ativo" : ""} aria-current={i.ativo(pathname) ? "page" : undefined} onClick={() => setAberto(false)}>
            {i.rotulo}
          </Link>
        ))}
        <form action={terminarSessao}>
          <button type="submit">Terminar sessão</button>
        </form>
      </nav>
      {email && <p className="adm-conta">{email}</p>}
    </aside>
  );
}
