"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { guardarEspaco, reporEspaco } from "@/app/(admin)/actions-pagina";
import { urlImagem, IMAGEM_MAX_BYTES, IMAGEM_TIPOS } from "@/lib/blog";
import { COR_HEX, conteudoDoSlot, LIMITES, type Cor, type DefSlot, type LinhaSlot } from "@/lib/home";
import { CartaoHome } from "@/components/CartaoHome";

const SECCAO: Record<string, string> = { destaque: "grid hero", cartao: "grid row2", faixa: "grid row3" };

/** Ícone “A” que alterna a cor do texto entre preto e branco. */
function BotaoCor({ nome, valor, onMudar, rotulo }: { nome: string; valor: Cor; onMudar: (c: Cor) => void; rotulo: string }) {
  const branco = valor === "branco";
  return (
    <>
      <input type="hidden" name={nome} value={valor} />
      <button
        type="button"
        className={"adm-cor" + (branco ? " branco" : "")}
        aria-pressed={branco}
        aria-label={`${rotulo}: ${branco ? "branco" : "preto"}. Carregar para mudar para ${branco ? "preto" : "branco"}.`}
        title={branco ? "Texto branco (carregar para preto)" : "Texto preto (carregar para branco)"}
        onClick={() => onMudar(branco ? "preto" : "branco")}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="M5 19 12 4l7 15M8 14h8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </>
  );
}

export function SlotForm({ def, linha }: { def: DefSlot; linha: LinhaSlot | null }) {
  const inicial = conteudoDoSlot(def, linha);
  const [estado, acao, aEnviar] = useActionState(guardarEspaco, null);
  const [estadoRepor, acaoRepor, aRepor] = useActionState(reporEspaco, null);
  const [tag, setTag] = useState(inicial.tag);
  const [title, setTitle] = useState(inicial.title);
  const [text, setText] = useState(inicial.text);
  const [href, setHref] = useState(inicial.href);
  const [cTag, setCTag] = useState<Cor>(inicial.cores.tag);
  const [cTitulo, setCTitulo] = useState<Cor>(inicial.cores.title);
  const [cTexto, setCTexto] = useState<Cor>(inicial.cores.text);
  const entrada = useRef<HTMLInputElement>(null);
  const [novaUrl, setNovaUrl] = useState<string | null>(null);
  const [removida, setRemovida] = useState(false);
  const [erroImagem, setErroImagem] = useState<string | null>(null);
  const tem = (c: string) => def.campos.includes(c as never);

  const atualUrl = urlImagem(inicial.imagemCaminho) ?? inicial.imagemPadrao;
  const mostrada = novaUrl ?? (removida ? inicial.imagemPadrao : atualUrl);

  useEffect(() => () => { if (novaUrl) URL.revokeObjectURL(novaUrl); }, [novaUrl]);

  function escolher(e: React.ChangeEvent<HTMLInputElement>) {
    const ficheiro = e.target.files?.[0];
    setErroImagem(null);
    if (!ficheiro) { setNovaUrl(null); return; }
    if (!IMAGEM_TIPOS.split(",").includes(ficheiro.type)) { setErroImagem("Usa uma imagem JPG, PNG, WebP ou GIF."); e.target.value = ""; setNovaUrl(null); return; }
    if (ficheiro.size > IMAGEM_MAX_BYTES) { setErroImagem("A imagem é demasiado grande. O máximo são 5 MB."); e.target.value = ""; setNovaUrl(null); return; }
    setRemovida(false);
    setNovaUrl(URL.createObjectURL(ficheiro));
  }
  function voltarImagemOriginal() {
    if (entrada.current) entrada.current.value = "";
    setNovaUrl(null);
    setErroImagem(null);
    setRemovida(true);
  }
  useEffect(() => {
    if (estado?.ok) { if (entrada.current) entrada.current.value = ""; setNovaUrl(null); setRemovida(false); }
  }, [estado]);

  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    startTransition(() => acao(dados));
  }
  function repor(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!window.confirm("Repor o conteúdo original deste espaço?")) return;
    const dados = new FormData(e.currentTarget);
    startTransition(() => acaoRepor(dados));
  }

  // Pré-visualização: as mesmas classes e a mesma estrutura do site, por isso o tamanho é o real.
  const previaLinha: LinhaSlot = {
    slot: def.slot, tag, title, text, href, tag_color: cTag, title_color: cTitulo, text_color: cTexto, image_path: removida ? null : (novaUrl ? null : inicial.imagemCaminho),
  };
  const grupo = def.slot.split("-")[0];
  const miolo = <CartaoHome def={def} linha={previaLinha} semLigacao />;
  const previa = novaUrl && tem("image")
    ? <div className="adm-previa-img" style={{ ["--nova-img" as string]: `url("${novaUrl}")` }}>{miolo}</div>
    : miolo;

  return (
    <div className="adm-editor">
      <form className="adm-form" onSubmit={enviar} noValidate>
        <input type="hidden" name="slot" value={def.slot} />
        {tem("tag") && (
          <>
            <label htmlFor="tag">Rubrica</label>
            <div className="adm-com-cor">
              <input id="tag" name="tag" type="text" value={tag} onChange={(e) => setTag(e.target.value)} maxLength={LIMITES.tag} />
              <BotaoCor nome="tag_color" valor={cTag} onMudar={setCTag} rotulo="Cor da rubrica" />
            </div>
          </>
        )}
        <label htmlFor="title">Título</label>
        <div className="adm-com-cor">
          <textarea id="title" name="title" rows={3} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={LIMITES.title} required />
          <BotaoCor nome="title_color" valor={cTitulo} onMudar={setCTitulo} rotulo="Cor do título" />
        </div>
        <p className="adm-dica">Cada linha fica como a escreveres (até 4 linhas, {LIMITES.title} carateres).</p>
        {tem("text") && (
          <>
            <label htmlFor="text">Texto</label>
            <div className="adm-com-cor">
              <textarea id="text" name="text" rows={3} value={text} onChange={(e) => setText(e.target.value)} maxLength={LIMITES.text} />
              <BotaoCor nome="text_color" valor={cTexto} onMudar={setCTexto} rotulo="Cor do texto" />
            </div>
          </>
        )}
        {tem("image") && (
          <>
            <label htmlFor="image">Imagem</label>
            <div className="adm-imagem">
              {mostrada && /* eslint-disable-next-line @next/next/no-img-element */ <img src={mostrada} alt="" className="adm-imagem-previa" />}
              {!mostrada && <p className="adm-dica">Sem imagem própria: o espaço usa a imagem original do site.</p>}
              <div className="adm-imagem-acoes">
                <input id="image" ref={entrada} type="file" name="image" accept={IMAGEM_TIPOS} onChange={escolher} />
                {(novaUrl || inicial.imagemCaminho) && (
                  <button type="button" className="adm-btn adm-btn-claro adm-btn-pequeno" onClick={voltarImagemOriginal}>Usar a imagem original</button>
                )}
              </div>
              <p className="adm-dica">JPG, PNG, WebP ou GIF, até 5 MB. A imagem é recortada para caber no espaço, que tem sempre o mesmo tamanho.</p>
              {erroImagem && <p className="adm-erro" role="alert">{erroImagem}</p>}
              <input type="hidden" name="remove_image" value={removida && !novaUrl ? "1" : ""} />
            </div>
          </>
        )}
        <label htmlFor="href">Ligação ao clicar</label>
        <input id="href" name="href" type="text" value={href} onChange={(e) => setHref(e.target.value)} placeholder="/blog/3/" />
        <p className="adm-dica">Uma página deste site, por exemplo <code>/blog/3/</code> (artigo do blogue) ou <code>/livros/</code>.</p>

        {estado?.erro && <p className="adm-erro" role="alert">{estado.erro}</p>}
        {estado?.ok && <p className="adm-ok" role="status">{estado.ok}</p>}
        <div className="adm-botoes">
          <button type="submit" className="adm-btn" disabled={aEnviar}>Guardar</button>
          <Link href="/dashboard/pagina-inicial/" className="adm-btn adm-btn-claro">Voltar</Link>
        </div>
      </form>

      <section className="adm-previa" aria-label="Pré-visualização">
        <p className="adm-previa-rotulo">Pré-visualização (tamanho real do espaço)</p>
        <div className="page adm-previa-pagina">
          {SECCAO[grupo]
            ? <section className={SECCAO[grupo]}>{previa}</section>
            : <section className="emais"><div className="thumbs">{previa}</div></section>}
        </div>
        {linha && (
          <form onSubmit={repor} className="adm-repor">
            <input type="hidden" name="slot" value={def.slot} />
            <button type="submit" className="adm-btn adm-btn-perigo adm-btn-pequeno" disabled={aRepor}>Repor original</button>
            {estadoRepor?.erro && <span className="adm-erro" role="alert"> {estadoRepor.erro}</span>}
          </form>
        )}
      </section>
    </div>
  );
}
