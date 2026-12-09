import Link from "next/link";
import type { CSSProperties } from "react";
import { urlImagem } from "@/lib/blog";
import { COR_HEX, conteudoDoSlot, ehCor, type DefSlot, type LinhaSlot } from "@/lib/home";

/** Título com quebras de linha ("\n" vira <br />). */
function Linhas({ texto }: { texto: string }) {
  const partes = texto.split("\n");
  return (
    <>
      {partes.map((p, i) => (
        <span key={i}>
          {p}
          {i < partes.length - 1 && <br />}
        </span>
      ))}
    </>
  );
}

function estiloImagem(c: ReturnType<typeof conteudoDoSlot>): CSSProperties | undefined {
  const url = urlImagem(c.imagemCaminho);
  if (url) return { backgroundImage: `url("${url}")` };
  if (c.imagemPadrao) return { backgroundImage: `url(${c.imagemPadrao})` };
  return undefined; // a imagem original vem do CSS
}

/**
 * Um espaço da página inicial. Usa as mesmas classes de sempre, por isso o tamanho e a posição não mudam;
 * só o conteúdo (rubrica, título, texto, imagem e ligação) vem do editor.
 */
export function CartaoHome({ def, linha, semLigacao, editar }: { def: DefSlot; linha?: LinhaSlot | null; semLigacao?: boolean; editar?: boolean }) {
  const c = conteudoDoSlot(def, linha);
  // Só se aplica cor própria quando o editor guardou uma; senão vale a cor original do espaço (CSS).
  const cor = (v?: string | null, k?: "tag" | "title" | "text"): CSSProperties | undefined => (ehCor(v) && k ? { color: COR_HEX[c.cores[k]] } : undefined);
  const eTag = cor(linha?.tag_color, "tag"), eTitulo = cor(linha?.title_color, "title"), eTexto = cor(linha?.text_color, "text");
  const aria = "Ler o artigo: " + c.title.replace(/\n/g, " ");
  // No modo de edição (pré-visualização do editor) o clique abre o editor deste espaço, na janela principal.
  const ligacao = editar
    ? <a className="card-link vista-editar" href={`/dashboard/pagina-inicial/${def.slot}/`} target="_top" aria-label={"Editar: " + c.title.replace(/\n/g, " ")}><span>Editar</span></a>
    : semLigacao ? null : <Link className="card-link" href={c.href} aria-label={aria}></Link>;
  const imagemInline = def.slot.startsWith("cartao") ? undefined : estiloImagem(c);

  if (def.slot.startsWith("emais")) {
    return (
      <figure>
        <div style={estiloImagem(c)}></div>
        <h3 style={eTitulo}><Linhas texto={c.title} /></h3>
        {ligacao}
      </figure>
    );
  }
  if (def.slot.startsWith("cartao")) {
    return (
      <article className={"card small " + (def.slot === "cartao-1" ? "s1" : def.slot === "cartao-2" ? "s2" : "s3")}>
        <div className="txt">
          <span className="tag" style={eTag}>{c.tag}</span>
          <h2 style={eTitulo}><Linhas texto={c.title} /></h2>
          <p style={eTexto}><Linhas texto={c.text} /></p>
          <span className="more">Ler mais</span>
        </div>
        <div className="pic" style={estiloImagem(c)}></div>
        {ligacao}
      </article>
    );
  }
  const classe = def.slot === "destaque-1" ? "card c1" : def.slot === "destaque-2" ? "card c2" : def.slot === "faixa-esquerda" ? "card kids" : "card big";
  return (
    <article className={classe} style={imagemInline}>
      <span className="tag" style={eTag}>{c.tag}</span>
      <h2 style={eTitulo}><Linhas texto={c.title} /></h2>
      <p style={eTexto}><Linhas texto={c.text} /></p>
      <span className="more">Ler mais</span>
      {ligacao}
    </article>
  );
}
