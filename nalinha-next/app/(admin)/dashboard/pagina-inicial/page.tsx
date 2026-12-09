import type { Metadata } from "next";
import Link from "next/link";
import { exigirEditor } from "@/lib/auth";
import { conteudoDoSlot, SLOTS } from "@/lib/home";
import { lerSlotsPublicos } from "@/lib/home-publico";

export const metadata: Metadata = { title: "Página inicial" };
export const dynamic = "force-dynamic";

export default async function PaginaInicial() {
  await exigirEditor();
  const slots = await lerSlotsPublicos();
  const grupos = [...new Set(SLOTS.map((s) => s.grupo))];
  return (
    <>
      <div className="adm-cab">
        <h1>Página inicial</h1>
        <Link href="/" className="adm-btn adm-btn-claro" target="_blank">Ver o site</Link>
      </div>
      <p className="adm-nota">Aqui mudas o <strong>conteúdo</strong> de cada espaço (rubrica, título, texto, imagem e ligação). O cabeçalho, os menus, o rodapé e o tamanho dos cartões não se alteram.</p>
      {grupos.map((g) => (
        <section key={g}>
          <h2 className="adm-grupo">{g}</h2>
          <ul className="adm-lista">
            {SLOTS.filter((s) => s.grupo === g).map((s) => {
              const c = conteudoDoSlot(s, slots[s.slot]);
              return (
                <li key={s.slot}>
                  <div>
                    <strong>{c.title.replace(/\n/g, " ")}</strong>
                    <span className="adm-meta">{s.rotulo}{c.tag ? ` · ${c.tag}` : ""} · {c.alterado ? "alterado" : "original"}</span>
                  </div>
                  <div className="adm-linha-acoes">
                    <Link href={`/dashboard/pagina-inicial/${s.slot}/`} className="adm-btn adm-btn-claro">Editar</Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}
