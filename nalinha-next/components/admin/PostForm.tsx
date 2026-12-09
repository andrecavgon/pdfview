"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { guardarArtigo } from "@/app/(admin)/actions";
import { CARTOES, IMAGEM_MAX_BYTES, IMAGEM_TIPOS, RUBRICAS, tagsParaTexto, tratarTags, urlImagem, type Post } from "@/lib/blog";
import { CorpoArtigo } from "@/components/CorpoArtigo";
import { BotaoApagar } from "@/components/admin/BotaoApagar";

export function PostForm({ post, aviso }: { post?: Post; aviso?: string }) {
  const [estado, acao, aEnviar] = useActionState(guardarArtigo, null);
  const [category, setCategory] = useState(post?.category ?? "");
  const [title, setTitle] = useState(post?.title ?? "");
  const [subtitle, setSubtitle] = useState(post?.subtitle ?? "");
  const [body, setBody] = useState(post?.body ?? "");
  const [author, setAuthor] = useState(post?.author_name ?? "");
  const [tags, setTags] = useState(tagsParaTexto(post?.tags));
  const [card, setCard] = useState(post?.card_variant ?? "");
  const publicado = Boolean(post?.published_at);

  // Imagem de introdução: a atual (se existir), uma nova escolhida agora, ou nenhuma (removida).
  const entrada = useRef<HTMLInputElement>(null);
  const [novaUrl, setNovaUrl] = useState<string | null>(null);
  const [removida, setRemovida] = useState(false);
  const [erroImagem, setErroImagem] = useState<string | null>(null);
  const atualUrl = post?.image_path ? urlImagem(post.image_path) : null;
  const imagemMostrada = novaUrl ?? (removida ? null : atualUrl);

  useEffect(() => {
    return () => { if (novaUrl) URL.revokeObjectURL(novaUrl); };
  }, [novaUrl]);

  function escolherImagem(e: React.ChangeEvent<HTMLInputElement>) {
    const ficheiro = e.target.files?.[0];
    setErroImagem(null);
    if (!ficheiro) { setNovaUrl(null); return; }
    if (!IMAGEM_TIPOS.split(",").includes(ficheiro.type)) {
      setErroImagem("Usa uma imagem JPG, PNG, WebP ou GIF.");
      e.target.value = "";
      setNovaUrl(null);
      return;
    }
    if (ficheiro.size > IMAGEM_MAX_BYTES) {
      setErroImagem("A imagem é demasiado grande. O máximo são 5 MB.");
      e.target.value = "";
      setNovaUrl(null);
      return;
    }
    setRemovida(false);
    setNovaUrl(URL.createObjectURL(ficheiro));
  }
  function removerImagem() {
    if (entrada.current) entrada.current.value = "";
    setNovaUrl(null);
    setErroImagem(null);
    setRemovida(Boolean(atualUrl));
  }
  // Depois de guardar com sucesso, a imagem escolhida passa a ser a imagem do artigo (vem do servidor).
  useEffect(() => {
    if (estado?.ok) {
      if (entrada.current) entrada.current.value = "";
      setNovaUrl(null);
      setRemovida(false);
    }
  }, [estado]);

  // Enviamos os dados sem reiniciar o formulário: se a gravação falhar, o que foi escrito mantém-se.
  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const dados = new FormData(e.currentTarget, submitter);
    startTransition(() => acao(dados));
  }

  return (
    <div className="adm-editor">
      <form className="adm-form" onSubmit={enviar} noValidate>
        {post && <input type="hidden" name="id" value={post.id} />}
        <label htmlFor="category">Rubrica</label>
        <select id="category" name="category" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">Sem rubrica</option>
          {RUBRICAS.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>

        <label htmlFor="title">Título</label>
        <input id="title" name="title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} required />

        <label htmlFor="subtitle">Subtítulo</label>
        <input id="subtitle" name="subtitle" type="text" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} maxLength={400} />

        <label htmlFor="image">Imagem de introdução</label>
        <div className="adm-imagem">
          {imagemMostrada ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imagemMostrada} alt="" className="adm-imagem-previa" />
          ) : (
            <p className="adm-dica">Sem imagem. Aparece no topo do artigo, por baixo do título.</p>
          )}
          <div className="adm-imagem-acoes">
            <input id="image" ref={entrada} type="file" name="image" accept={IMAGEM_TIPOS} onChange={escolherImagem} />
            {imagemMostrada && (
              <button type="button" className="adm-btn adm-btn-claro adm-btn-pequeno" onClick={removerImagem}>Remover imagem</button>
            )}
          </div>
          <p className="adm-dica">JPG, PNG, WebP ou GIF, até 5 MB.</p>
          {erroImagem && <p className="adm-erro" role="alert">{erroImagem}</p>}
          <input type="hidden" name="remove_image" value={removida && !novaUrl ? "1" : ""} />
        </div>

        <label htmlFor="body">Artigo</label>
        <textarea id="body" name="body" rows={14} value={body} onChange={(e) => setBody(e.target.value)} required />
        <p className="adm-dica">Deixa uma linha em branco entre parágrafos.</p>

        <label htmlFor="author_name">Autor</label>
        <input id="author_name" name="author_name" type="text" value={author} onChange={(e) => setAuthor(e.target.value)} maxLength={120} />

        <label htmlFor="tags">Hashtags</label>
        <input id="tags" name="tags" type="text" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="poesia, Cascais, leitura" />

        <label htmlFor="card_variant">Cartão</label>
        <select id="card_variant" name="card_variant" value={card} onChange={(e) => setCard(e.target.value)}>
          {CARTOES.map((c) => <option key={c.valor} value={c.valor}>{c.rotulo}</option>)}
        </select>

        {aviso && <p className="adm-ok" role="status">{aviso}</p>}
        {estado?.erro && <p className="adm-erro" role="alert">{estado.erro}</p>}
        {estado?.ok && <p className="adm-ok" role="status">{estado.ok}</p>}

        <div className="adm-botoes">
          {!post && (
            <>
              <button type="submit" name="acao" value="rascunho" className="adm-btn adm-btn-claro" disabled={aEnviar}>Guardar rascunho</button>
              <button type="submit" name="acao" value="publicar" className="adm-btn" disabled={aEnviar}>Publicar</button>
            </>
          )}
          {post && !publicado && (
            <>
              <button type="submit" name="acao" value="rascunho" className="adm-btn adm-btn-claro" disabled={aEnviar}>Guardar rascunho</button>
              <button type="submit" name="acao" value="publicar" className="adm-btn" disabled={aEnviar}>Publicar</button>
            </>
          )}
          {post && publicado && (
            <>
              <button type="submit" name="acao" value="guardar" className="adm-btn" disabled={aEnviar}>Guardar alterações</button>
              <Link href={`/blog/${post.id}/`} className="adm-btn adm-btn-claro">Ver no site</Link>
            </>
          )}
        </div>
      </form>

      <section className="adm-previa" aria-label="Pré-visualização">
        <p className="adm-previa-rotulo">Pré-visualização</p>
        <article className="artigo">
          <p className="art-tag">{category || "Sem rubrica"}</p>
          <h1>{title || "Título do artigo"}</h1>
          {subtitle && <p className="art-sub">{subtitle}</p>}
          <p className="art-meta">Por {author || "Redação Na Linha"}</p>
          {imagemMostrada && (
            <figure className="art-fig">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imagemMostrada} alt="" className="blog-img" />
            </figure>
          )}
          {body ? <CorpoArtigo texto={body} /> : <p className="adm-dica">O texto aparece aqui enquanto escreves.</p>}
          {tratarTags(tags).length > 0 && (
            <p className="art-tags">{tratarTags(tags).map((t) => "#" + t).join("  ")}</p>
          )}
        </article>
      </section>

      {post && (
        <div className="adm-zona-perigo">
          <BotaoApagar id={post.id} titulo={post.title} voltar />
        </div>
      )}
    </div>
  );
}
