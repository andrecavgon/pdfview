"use client";

import { startTransition, useActionState, useState } from "react";
import { atualizarCatalogoAgora, guardarFolha, verificarFolha } from "@/app/(admin)/actions-pagina";
import { normalizarUrlFolha } from "@/lib/catalogo";

export function FormFolha({ urlAtual }: { urlAtual: string }) {
  const [url, setUrl] = useState(urlAtual);
  const [guardado, acaoGuardar, aGuardar] = useActionState(guardarFolha, null);
  const [testado, acaoTestar, aTestar] = useActionState(verificarFolha, null);
  const [atualizado, acaoAtualizar, aAtualizar] = useActionState(atualizarCatalogoAgora, null);
  const norm = url.trim() ? normalizarUrlFolha(url) : null;
  const abrir = norm && "abrir" in norm ? norm.abrir : null;
  // A resposta do servidor deixa de aparecer assim que o endereço é alterado (já não se refere ao que está escrito).
  const [alterado, setAlterado] = useState(false);
  const resposta = alterado ? null : (guardado ?? testado);

  function enviar(acao: (d: FormData) => void) {
    return (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); setAlterado(false); startTransition(() => acao(new FormData(e.currentTarget))); };
  }
  return (
    <div className="adm-folha-q">
      <ol className="adm-passos">
        <li>Na tua folha do Google: <strong>Ficheiro → Partilhar → Publicar na Web</strong>.</li>
        <li>Escolhe o separador com os livros e o formato <strong>Valores separados por vírgulas (.csv)</strong>, e carrega em Publicar.</li>
        <li>Cola aqui o link que o Google der e carrega em <strong>Guardar</strong>.</li>
      </ol>
      <p className="adm-dica">A primeira linha da folha são os cabeçalhos: <code>titulo</code>, <code>autores</code>, <code>editora</code>, <code>tema</code>, <code>tema2</code>. Cada linha seguinte é um livro.</p>
      <form className="adm-form" onSubmit={enviar(acaoGuardar)} noValidate>
        <label htmlFor="url">Endereço da folha</label>
        <input id="url" name="url" type="text" value={url} onChange={(e) => { setUrl(e.target.value); setAlterado(true); }} placeholder="https://docs.google.com/spreadsheets/d/e/…/pub?output=csv" autoComplete="off" />
        {norm && "erro" in norm && <p className="adm-erro" role="alert">{norm.erro}</p>}
        {resposta?.erro && <p className="adm-erro" role="alert">{resposta.erro}</p>}
        {resposta?.ok && <p className="adm-ok" role="status">{resposta.ok}</p>}
        {resposta?.resumo && (
          <p className="adm-resumo">Colunas: {resposta.resumo.colunas.join(", ")}. Primeiros livros: {resposta.resumo.exemplos.join(" · ")}.</p>
        )}
        <div className="adm-botoes">
          <button type="submit" className="adm-btn" disabled={aGuardar}>Guardar</button>
          <button type="button" className="adm-btn adm-btn-claro" disabled={aTestar} onClick={(e) => { const f = e.currentTarget.form; if (f) { setAlterado(false); startTransition(() => acaoTestar(new FormData(f))); } }}>Testar</button>
          {abrir && <a className="adm-btn adm-btn-claro" href={abrir} target="_blank" rel="noopener noreferrer">Abrir a folha</a>}
        </div>
      </form>
      <form onSubmit={(e) => { e.preventDefault(); startTransition(() => acaoAtualizar()); }}>
        <button type="submit" className="adm-btn adm-btn-claro" disabled={aAtualizar}>Atualizar o site agora</button>
        {atualizado?.ok && <span className="adm-ok" role="status"> {atualizado.ok}</span>}
      </form>
      <p className="adm-dica">O site relê a folha sozinho de 5 em 5 minutos. Depois de editares a folha podes esperar, ou carregar em “Atualizar o site agora”.</p>
      {abrir && /^https:\/\/docs\.google\.com\/spreadsheets\/d\/e\//.test(abrir) && (
        <iframe title="Pré-visualização da folha" src={abrir.replace("output=html", "widget=true&headers=false")} />
      )}
    </div>
  );
}
