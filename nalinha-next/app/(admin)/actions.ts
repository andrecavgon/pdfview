"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigirEditor, obterEditor } from "@/lib/auth";
import { IMAGEM_MAX_BYTES, IMAGENS_BUCKET, detetarImagem, faltaColunaImagem, lerId, mensagemErroBD, validarArtigo } from "@/lib/blog";
import { supabaseConfigurado, variaveisEmFalta } from "@/lib/supabase/config";
import { criarClienteServidor } from "@/lib/supabase/server";

export type Estado = { erro?: string; ok?: string } | null;

const ERRO_ENTRADA = "E-mail ou palavra-passe incorretos.";

/* ---------- Início e fim de sessão ---------- */

export async function entrar(_anterior: Estado, f: FormData): Promise<Estado> {
  // Campo-armadilha: um visitante humano nunca o preenche. Se vier preenchido, rejeita sem falar com o Supabase.
  if (String(f.get("website") ?? "") !== "") return { erro: ERRO_ENTRADA };

  const email = String(f.get("email") ?? "").trim();
  const palavraPasse = String(f.get("password") ?? "");
  if (!email || !palavraPasse) return { erro: "Preenche o e-mail e a palavra-passe." };

  const falta = variaveisEmFalta();
  if (falta.length) return { erro: "Configuração em falta no servidor: " + falta.join(", ") + "." };

  const supabase = await criarClienteServidor();
  const { error } = await supabase.auth.signInWithPassword({ email, password: palavraPasse });
  if (error) return { erro: ERRO_ENTRADA };

  // A conta tem de ser a do editor autorizado; qualquer outra sessão é fechada.
  const editor = await obterEditor();
  if (!editor) {
    await supabase.auth.signOut();
    return { erro: ERRO_ENTRADA };
  }
  redirect("/dashboard/");
}

export async function terminarSessao(): Promise<void> {
  if (supabaseConfigurado()) {
    const supabase = await criarClienteServidor();
    await supabase.auth.signOut();
  }
  redirect("/login/");
}

/* ---------- Palavra-passe ---------- */

export async function alterarPalavraPasse(_anterior: Estado, f: FormData): Promise<Estado> {
  await exigirEditor();
  const atual = String(f.get("atual") ?? "");
  const nova = String(f.get("nova") ?? "");
  const confirmar = String(f.get("confirmar") ?? "");
  if (!atual || !nova || !confirmar) return { erro: "Preenche os três campos." };
  if (nova !== confirmar) return { erro: "A confirmação não coincide com a nova palavra-passe." };

  const supabase = await criarClienteServidor();
  const { error } = await supabase.auth.updateUser({ password: nova, current_password: atual });
  if (error) {
    const codigo = (error as { code?: string }).code ?? "";
    const msg = error.message ?? "";
    if (codigo === "weak_password" || codigo === "same_password" || /new password|should be different|at least|weak/i.test(msg)) {
      return { erro: "A nova palavra-passe foi recusada. Escolhe uma mais forte e diferente da atual." };
    }
    if (codigo === "reauthentication_needed" || codigo === "reauthentication_not_valid") {
      return { erro: "O Supabase pede uma confirmação adicional. Termina a sessão, volta a entrar e tenta outra vez." };
    }
    if (codigo === "invalid_credentials" || /current password|incorrect|invalid/i.test(msg)) {
      return { erro: "A palavra-passe atual está incorreta." };
    }
    return { erro: "Não foi possível alterar a palavra-passe. Tenta outra vez." };
  }
  return { ok: "Palavra-passe alterada. Usa a nova na próxima vez que entrares." };
}

/* ---------- Artigos ---------- */

type Cliente = Awaited<ReturnType<typeof criarClienteServidor>>;

function atualizarCaches(id?: number) {
  revalidatePath("/");
  revalidatePath("/blog/");
  revalidatePath("/sitemap.xml");
  revalidatePath("/dashboard/");
  if (id) {
    revalidatePath(`/blog/${id}/`);
    revalidatePath(`/dashboard/posts/${id}/edit/`);
  }
}

/** Valida o ficheiro de imagem (tamanho e tipo verdadeiro) antes de qualquer gravação. */
async function lerImagem(f: FormData): Promise<{ erro: string } | { ficheiro: File; bytes: Uint8Array; ext: string; mime: string } | null> {
  const bruto = f.get("image");
  if (!(bruto instanceof File) || bruto.size === 0) return null;
  if (bruto.size > IMAGEM_MAX_BYTES) return { erro: "A imagem é demasiado grande. O máximo são 5 MB." };
  const bytes = new Uint8Array(await bruto.arrayBuffer());
  const tipo = detetarImagem(bytes);
  if (!tipo) return { erro: "O ficheiro não é uma imagem válida. Usa JPG, PNG, WebP ou GIF." };
  return { ficheiro: bruto, bytes, ...tipo };
}

/** Envia a imagem para o Supabase Storage com a sessão do editor e devolve o caminho guardado. */
async function enviarImagem(supabase: Cliente, img: { bytes: Uint8Array; ext: string; mime: string }): Promise<{ caminho: string } | { erro: string }> {
  const caminho = `${new Date().getUTCFullYear()}/${crypto.randomUUID()}.${img.ext}`;
  const { error } = await supabase.storage.from(IMAGENS_BUCKET).upload(caminho, img.bytes, { contentType: img.mime, upsert: false, cacheControl: "31536000" });
  if (error) {
    if (/bucket not found/i.test(error.message ?? "")) {
      return { erro: "O armazenamento de imagens ainda não existe no Supabase. Corre o SQL de supabase/blog_images.sql e tenta outra vez." };
    }
    if (/row-level security|unauthorized|not allowed|policy/i.test(error.message ?? "")) {
      return { erro: "O Supabase recusou o envio da imagem. Confirma que o UID do editor no SQL das imagens é o de BLOG_EDITOR_USER_ID." };
    }
    return { erro: "Não foi possível enviar a imagem. Tenta outra vez." };
  }
  return { caminho };
}

/** Apaga uma imagem antiga; uma falha aqui não impede a gravação do artigo. */
async function apagarImagem(supabase: Cliente, caminho: string | null | undefined) {
  if (!caminho) return;
  try {
    await supabase.storage.from(IMAGENS_BUCKET).remove([caminho]);
  } catch {
    // fica um ficheiro órfão, sem consequências para o site
  }
}

/** Criar ou editar. O botão carregado diz o que fazer: "rascunho", "publicar" ou "guardar". */
export async function guardarArtigo(_anterior: Estado, f: FormData): Promise<Estado> {
  await exigirEditor();
  const acao = String(f.get("acao") ?? "");
  if (!["rascunho", "publicar", "guardar"].includes(acao)) return { erro: "Ação desconhecida." };

  const validado = validarArtigo(f);
  if (!validado.ok) return { erro: validado.erro };

  const idTexto = String(f.get("id") ?? "").trim();
  const id = idTexto ? lerId(idTexto) : null;
  if (idTexto && id === null) return { erro: "O identificador do artigo não é válido." };

  const imagem = await lerImagem(f);
  if (imagem && "erro" in imagem) return { erro: imagem.erro };
  const removerImagem = String(f.get("remove_image") ?? "") === "1";

  const supabase = await criarClienteServidor();
  const agora = new Date().toISOString();

  if (id === null) {
    // Criar: rascunho → published_at = null; publicar → data e hora do servidor.
    let caminho: string | null = null;
    if (imagem) {
      const env = await enviarImagem(supabase, imagem);
      if ("erro" in env) return { erro: env.erro };
      caminho = env.caminho;
    }
    const linha: Record<string, unknown> = { ...validado.dados, published_at: acao === "publicar" ? agora : null };
    if (caminho) linha.image_path = caminho;
    const { data, error } = await supabase.from("blog_posts").insert(linha).select("id").single();
    if (error || !data) {
      await apagarImagem(supabase, caminho);
      return { erro: mensagemErroBD(error) };
    }
    atualizarCaches(data.id);
    redirect(`/dashboard/posts/${data.id}/edit/?${acao === "publicar" ? "publicado" : "criado"}=1`);
  }

  // Editar: lê o artigo para saber se já tem data de publicação (publica-se uma única vez) e qual é a imagem atual.
  let leitura = await supabase.from("blog_posts").select("id,published_at,image_path").eq("id", id).maybeSingle();
  if (faltaColunaImagem(leitura.error)) {
    if (imagem) return { erro: mensagemErroBD(leitura.error) };
    leitura = (await supabase.from("blog_posts").select("id,published_at").eq("id", id).maybeSingle()) as typeof leitura;
  }
  if (leitura.error) return { erro: mensagemErroBD(leitura.error) };
  const atual = leitura.data as { id: number; published_at: string | null; image_path?: string | null } | null;
  if (!atual) return { erro: "Este artigo já não existe. Pode ter sido apagado." };

  const alteracoes: Record<string, unknown> = { ...validado.dados };
  if (acao === "publicar" && !atual.published_at) alteracoes.published_at = agora;
  if (acao === "rascunho" && atual.published_at) return { erro: "Este artigo já está publicado. Usa Guardar alterações." };

  let novoCaminho: string | null = null;
  if (imagem) {
    const env = await enviarImagem(supabase, imagem);
    if ("erro" in env) return { erro: env.erro };
    novoCaminho = env.caminho;
    alteracoes.image_path = novoCaminho;
  } else if (removerImagem && atual.image_path) {
    alteracoes.image_path = null;
  }

  const { data: linhas, error } = await supabase.from("blog_posts").update(alteracoes).eq("id", id).select("id");
  if (error || !linhas || linhas.length === 0) {
    await apagarImagem(supabase, novoCaminho);
    if (error) return { erro: mensagemErroBD(error) };
    return { erro: "Este artigo já não existe. Pode ter sido apagado." };
  }
  // Só depois de gravar é que se apaga a imagem substituída ou removida.
  if (novoCaminho || (removerImagem && !imagem)) await apagarImagem(supabase, atual.image_path);

  atualizarCaches(id);
  return { ok: acao === "publicar" && !atual.published_at ? "Artigo publicado." : "Alterações guardadas." };
}

/** Apaga só o artigo indicado (e a sua imagem). Distingue sucesso de falha e de artigo já apagado. */
export async function apagarArtigo(_anterior: Estado, f: FormData): Promise<Estado> {
  await exigirEditor();
  const id = lerId(f.get("id"));
  if (id === null) return { erro: "O identificador do artigo não é válido." };

  const supabase = await criarClienteServidor();
  let leitura = await supabase.from("blog_posts").select("id,image_path").eq("id", id).maybeSingle();
  if (faltaColunaImagem(leitura.error)) leitura = (await supabase.from("blog_posts").select("id").eq("id", id).maybeSingle()) as typeof leitura;
  const caminho = (leitura.data as { image_path?: string | null } | null)?.image_path ?? null;

  const { data, error } = await supabase.from("blog_posts").delete().eq("id", id).select("id");
  if (error) return { erro: mensagemErroBD(error) };
  if (!data || data.length === 0) {
    atualizarCaches(id);
    return { erro: "Este artigo já tinha sido apagado." };
  }
  await apagarImagem(supabase, caminho);
  atualizarCaches(id);
  if (String(f.get("voltar") ?? "") === "lista") redirect("/dashboard/?apagado=1");
  return { ok: "Artigo apagado." };
}
