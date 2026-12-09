"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { adicionarLivro, procurarLivros } from "@/app/(admin)/actions-livros";
import { GENEROS } from "@/lib/livros-tipos";
import type { Sugestao } from "@/lib/livros-api";

export function FormLivro({ ligada, temas2, codigo }: { ligada: boolean; temas2: string[]; codigo: string }) {
  const [estado, acao, aEnviar] = useActionState(adicionarLivro, null);
  const [titulo, setTitulo] = useState("");
  const [autores, setAutores] = useState("");
  const [editora, setEditora] = useState("");
  const [tema, setTema] = useState("");
  const [tema2, setTema2] = useState("");
  const [sug, setSug] = useState<Sugestao[]>([]);
  const [aProcurar, setAProcurar] = useState(false);
  const [avisoPesquisa, setAvisoPesquisa] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);
  const versao = useRef(0);
  const escolhido = useRef(false);

  // Preenchimento automático: pesquisa enquanto escreves o título (ou o ISBN), com uma pequena pausa.
  useEffect(() => {
    if (escolhido.current) { escolhido.current = false; return; }
    const q = titulo.trim();
    if (q.length < 3) { setSug([]); setAvisoPesquisa(null); return; }
    const minha = ++versao.current;
    const t = setTimeout(async () => {
      setAProcurar(true);
      const r = await procurarLivros(q);
      if (minha !== versao.current) return;
      setAProcurar(false);
      setSug(r.itens);
      setAvisoPesquisa(r.erro ?? null);
    }, 450);
    return () => clearTimeout(t);
  }, [titulo]);

  useEffect(() => {
    if (estado?.ok) { setTitulo(""); setAutores(""); setEditora(""); setTema(""); setTema2(""); setSug([]); }
  }, [estado]);

  function escolher(s: Sugestao) {
    escolhido.current = true;
    setTitulo(s.titulo); setAutores(s.autores); setEditora(s.editora); setSug([]);
  }
  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    startTransition(() => acao(dados));
  }
  async function copiar() {
    try { await navigator.clipboard.writeText(codigo); setCopiado(true); setTimeout(() => setCopiado(false), 2000); } catch { /* o utilizador copia à mão */ }
  }

  return (
    <div className="adm-folha-q">
      {!ligada && (
        <details className="adm-nota" open>
          <summary><strong>Ligar a folha ao editor</strong> (uma única vez, 5 minutos)</summary>
          <ol className="adm-passos">
            <li>Abre a tua folha do Google, vai a <strong>Extensões → Apps Script</strong> e apaga o código que lá está.</li>
            <li>Cola o código abaixo e troca <code>COLA-AQUI-O-MESMO-SEGREDO-DO-SITE</code> por uma palavra-passe longa que inventes (o “segredo”).</li>
            <li>Carrega em <strong>Implementar → Nova implementação → Aplicação Web</strong>. Em “Executar como” escolhe <strong>Eu</strong> e em “Quem tem acesso” escolhe <strong>Qualquer pessoa</strong>. Autoriza quando o Google pedir e copia o endereço <code>…/exec</code>.</li>
            <li>No servidor do site, define <code>SHEETS_SCRIPT_URL</code> (esse endereço) e <code>SHEETS_SCRIPT_TOKEN</code> (o segredo) e volta a publicar o site.</li>
          </ol>
          <pre className="adm-codigo">{codigo}</pre>
          <button type="button" className="adm-btn adm-btn-claro adm-btn-pequeno" onClick={copiar}>{copiado ? "Copiado" : "Copiar código"}</button>
        </details>
      )}

      <form className="adm-form" onSubmit={enviar} noValidate>
        <label htmlFor="titulo">Título (ou ISBN)</label>
        <input id="titulo" name="titulo" type="text" value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={200} autoComplete="off" placeholder="Começa a escrever o título ou o ISBN…" />
        {aProcurar && <p className="adm-dica" role="status">A procurar…</p>}
        {avisoPesquisa && <p className="adm-dica">{avisoPesquisa}</p>}
        {sug.length > 0 && (
          <ul className="adm-sugestoes" aria-label="Sugestões">
            {sug.map((s) => (
              <li key={s.isbn + s.titulo}>
                <button type="button" onClick={() => escolher(s)}>
                  <strong>{s.titulo}</strong>
                  <span>{[s.autores, s.editora, s.ano].filter(Boolean).join(" · ")}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <label htmlFor="autores">Autores</label>
        <input id="autores" name="autores" type="text" value={autores} onChange={(e) => setAutores(e.target.value)} maxLength={300} />
        <p className="adm-dica">Vários autores separados por ponto e vírgula.</p>
        <label htmlFor="editora">Editora</label>
        <input id="editora" name="editora" type="text" value={editora} onChange={(e) => setEditora(e.target.value)} maxLength={120} />
        <label htmlFor="tema">Tema</label>
        <select id="tema" name="tema" value={tema} onChange={(e) => setTema(e.target.value)}>
          <option value="">Escolhe o tema</option>
          {GENEROS.map((g) => <option key={g.g} value={g.t}>{g.t}</option>)}
        </select>
        <label htmlFor="tema2">Tema secundário (opcional)</label>
        <input id="tema2" name="tema2" type="text" list="temas2" value={tema2} onChange={(e) => setTema2(e.target.value)} maxLength={60} />
        <datalist id="temas2">{temas2.map((t) => <option key={t} value={t} />)}</datalist>

        {estado?.erro && <p className="adm-erro" role="alert">{estado.erro}</p>}
        {estado?.ok && <p className="adm-ok" role="status">{estado.ok}</p>}
        <div className="adm-botoes">
          <button type="submit" className="adm-btn" disabled={aEnviar}>{aEnviar ? "A acrescentar…" : "Adicionar à folha"}</button>
        </div>
      </form>
    </div>
  );
}
