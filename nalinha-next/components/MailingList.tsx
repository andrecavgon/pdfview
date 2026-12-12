"use client";
import { useRef, useState } from "react";

export function MailingList() {
  const ref = useRef<HTMLDialogElement>(null);
  const [enviado, setEnviado] = useState(false);
  return (
    <>
      <button type="button" onClick={() => { setEnviado(false); ref.current?.showModal(); }}><span className="lbl">Mailing List</span></button>
      <dialog
        ref={ref}
        className="livro-dlg ml-dlg"
        aria-labelledby="ml-titulo"
        onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}
      >
        <button type="button" className="dlg-x" aria-label="Fechar" onClick={() => ref.current?.close()}>×</button>
        <div className="ml-body">
          <h3 id="ml-titulo">Mailing List</h3>
          <p>Recebe novidades, sugestões de leitura e eventos em Cascais.</p>
          {enviado ? (
            <p className="sim-ok" role="status">Obrigado! A subscrição foi simulada com sucesso (nada foi enviado, é só um teste).</p>
          ) : (
            <form className="sim-form" onSubmit={(e) => { e.preventDefault(); setEnviado(true); }}>
              <label>Nome<input type="text" name="nome" autoComplete="name" /></label>
              <label>Correio electrónico<input type="email" name="email" required autoComplete="email" /></label>
              <fieldset>
                <legend>Interesses</legend>
                <label className="sim-ck"><input type="checkbox" name="i" value="ficcao" defaultChecked /> Ficção</label>
                <label className="sim-ck"><input type="checkbox" name="i" value="naoficcao" /> Não Ficção</label>
                <label className="sim-ck"><input type="checkbox" name="i" value="infantil" /> Infantil</label>
                <label className="sim-ck"><input type="checkbox" name="i" value="cascais" /> Cascais</label>
                <label className="sim-ck"><input type="checkbox" name="i" value="expats" /> Expats (English)</label>
              </fieldset>
              <label>Frequência
                <select name="freq" defaultValue="Mensal"><option>Semanal</option><option>Quinzenal</option><option>Mensal</option></select>
              </label>
              <label className="sim-ck"><input type="checkbox" name="consent" required /> Aceito receber mensagens do Na Linha (simulação).</label>
              <button type="submit" className="sim-btn">Subscrever</button>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}
