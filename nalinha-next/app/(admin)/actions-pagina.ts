"use server";

import { revalidatePath } from "next/cache";
import { exigirEditor } from "@/lib/auth";
import { CHAVE_CATALOGO, normalizarUrlFolha } from "@/lib/catalogo";
import { apagarImagem, enviarImagem, lerImagem } from "@/lib/imagens";
import { ehCor, hrefValido, LIMITES, SLOT_POR_CHAVE } from "@/lib/home";
import { parseCSV } from "@/lib/livros";
import { criarClienteServidor } from "@/lib/supabase/server";

export type Estado = { erro?: string; ok?: string } | null;
export type EstadoFolha = { erro?: string; ok?: string; resumo?: { total: number; colunas: string[]; exemplos: string[] } } | null;

function erroBD(e: { code?: string; message?: string } | null | undefined, tabela: string): string {
  const code = e?.code ?? "", msg = e?.message ?? "";
  if (code === "42P01" || code === "PGRST205" || /could not find the table|does not exist/i.test(msg)) {
    return `A tabela ${tabela} ainda não existe no Supabase. Corre o SQL de supabase/home_and_settings.sql (SQL Editor → New query → Run) e tenta outra vez.`;
  }
  if (code === "42501" || /row-level security|permission denied/i.test(msg)) {
    return "O Supabase recusou a operação. Confirma que o UID do editor no SQL é o mesmo de BLOG_EDITOR_USER_ID.";
  }
  return "Não foi possível falar com a base de dados. Tenta outra vez dentro de instantes.";
}

const limpar = (v: FormDataEntryValue | null) => String(v ?? "").replace(/\r\n?/g, "\n").trim();

/* ---------- Página inicial ---------- */

export async function guardarEspaco(_anterior: Estado, f: FormData): Promise<Estado> {
  await exigirEditor();
  const def = SLOT_POR_CHAVE[String(f.get("slot") ?? "")];
  if (!def) return { erro: "Espaço desconhecido." };

  const tag = def.campos.includes("tag") ? limpar(f.get("tag")) : "";
  const title = limpar(f.get("title"));
  const text = def.campos.includes("text") ? limpar(f.get("text")) : "";
  const href = limpar(f.get("href"));
  const cor = (n: string) => { const v = String(f.get(n) ?? ""); return ehCor(v) ? v : null; };

  if (!title) return { erro: "O título não pode ficar vazio." };
  if (tag.length > LIMITES.tag) return { erro: `A rubrica tem no máximo ${LIMITES.tag} carateres.` };
  if (title.length > LIMITES.title) return { erro: `O título tem no máximo ${LIMITES.title} carateres.` };
  if (text.length > LIMITES.text) return { erro: `O texto tem no máximo ${LIMITES.text} carateres.` };
  if (title.split("\n").length > 4) return { erro: "O título pode ter no máximo 4 linhas." };
  if (href && !hrefValido(href)) return { erro: "A ligação tem de ser uma página deste site, por exemplo /blog/3/ ou /livros/." };

  const imagem = await lerImagem(f, "image");
  if (imagem && "erro" in imagem) return { erro: imagem.erro };

  const supabase = await criarClienteServidor();
  const atual = await supabase.from("home_slots").select("image_path").eq("slot", def.slot).maybeSingle();
  if (atual.error) return { erro: erroBD(atual.error, "home_slots") };
  const caminhoAntigo = (atual.data as { image_path: string | null } | null)?.image_path ?? null;

  let image_path = caminhoAntigo;
  let novo: string | null = null;
  if (imagem && "bytes" in imagem && def.campos.includes("image")) {
    const r = await enviarImagem(supabase, imagem, "home/");
    if ("erro" in r) return { erro: r.erro };
    novo = r.caminho;
    image_path = novo;
  } else if (String(f.get("remove_image") ?? "") === "1") {
    image_path = null;
  }

  const { error } = await supabase.from("home_slots").upsert(
    { slot: def.slot, tag, title, text, href: href || null, image_path, tag_color: cor("tag_color"), title_color: cor("title_color"), text_color: cor("text_color"), updated_at: new Date().toISOString() },
    { onConflict: "slot" },
  );
  if (error) {
    if (novo) await apagarImagem(supabase, novo);
    if (error.code === "42703" || error.code === "PGRST204") return { erro: "Falta preparar as cores no Supabase. Corre outra vez o SQL de supabase/home_and_settings.sql (SQL Editor → New query → Run) e tenta de novo." };
    return { erro: erroBD(error, "home_slots") };
  }
  if (image_path !== caminhoAntigo) await apagarImagem(supabase, caminhoAntigo);
  revalidatePath("/");
  revalidatePath("/dashboard/pagina-inicial/");
  return { ok: "Guardado. A página inicial já mostra a alteração." };
}

/** Volta ao conteúdo original do espaço. */
export async function reporEspaco(_anterior: Estado, f: FormData): Promise<Estado> {
  await exigirEditor();
  const def = SLOT_POR_CHAVE[String(f.get("slot") ?? "")];
  if (!def) return { erro: "Espaço desconhecido." };
  const supabase = await criarClienteServidor();
  const atual = await supabase.from("home_slots").select("image_path").eq("slot", def.slot).maybeSingle();
  if (atual.error) return { erro: erroBD(atual.error, "home_slots") };
  const { error } = await supabase.from("home_slots").delete().eq("slot", def.slot);
  if (error) return { erro: erroBD(error, "home_slots") };
  await apagarImagem(supabase, (atual.data as { image_path: string | null } | null)?.image_path);
  revalidatePath("/");
  revalidatePath("/dashboard/pagina-inicial/");
  return { ok: "Reposto o conteúdo original." };
}

/* ---------- Folha Google (catálogo de livros) ---------- */

async function lerFolha(url: string): Promise<{ erro: string } | { linhas: Record<string, string>[] }> {
  let r: Response;
  try { r = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10000) }); }
  catch { return { erro: "Não consegui abrir a folha (sem resposta). Confirma o endereço e tenta outra vez." }; }
  if (!r.ok) return { erro: "O Google recusou o acesso à folha. Publica-a na web (Ficheiro → Partilhar → Publicar na Web → CSV) ou partilha-a com “qualquer pessoa com o link”." };
  const txt = await r.text();
  if (/^\s*<(!doctype|html)/i.test(txt)) return { erro: "O endereço abre uma página e não os dados. Usa Ficheiro → Partilhar → Publicar na Web, escolhe o separador e o formato CSV, e cola esse link." };
  const linhas = parseCSV(txt);
  if (!linhas.length) return { erro: "A folha não tem livros. A primeira linha deve ter os cabeçalhos (titulo, autores, editora, tema, tema2) e as seguintes um livro cada." };
  return { linhas };
}

function resumir(linhas: Record<string, string>[]) {
  return { total: linhas.length, colunas: Object.keys(linhas[0]).filter(Boolean), exemplos: linhas.slice(0, 3).map((l) => l.titulo) };
}

/** Testa o endereço (sem guardar) e mostra quantos livros leu. */
export async function verificarFolha(_a: EstadoFolha, f: FormData): Promise<EstadoFolha> {
  await exigirEditor();
  const u = normalizarUrlFolha(String(f.get("url") ?? ""));
  if ("erro" in u) return { erro: u.erro };
  const l = await lerFolha(u.url);
  if ("erro" in l) return { erro: l.erro };
  const resumo = resumir(l.linhas);
  const faltam = ["titulo", "autores", "tema"].filter((c) => !resumo.colunas.includes(c));
  return { ok: faltam.length ? `Li ${resumo.total} livros, mas faltam colunas: ${faltam.join(", ")}.` : `Li ${resumo.total} livros. Está tudo certo.`, resumo };
}

/** Guarda o endereço (depois de o validar) e atualiza o catálogo do site. */
export async function guardarFolha(_a: EstadoFolha, f: FormData): Promise<EstadoFolha> {
  await exigirEditor();
  const bruto = String(f.get("url") ?? "").trim();
  const supabase = await criarClienteServidor();
  if (!bruto) {
    const { error } = await supabase.from("site_settings").delete().eq("key", CHAVE_CATALOGO);
    if (error) return { erro: erroBD(error, "site_settings") };
    atualizarCatalogo();
    return { ok: "Folha removida. O site voltou a usar o catálogo que vem com o site." };
  }
  const u = normalizarUrlFolha(bruto);
  if ("erro" in u) return { erro: u.erro };
  const l = await lerFolha(u.url);
  if ("erro" in l) return { erro: l.erro };
  const { error } = await supabase.from("site_settings").upsert({ key: CHAVE_CATALOGO, value: bruto, updated_at: new Date().toISOString() }, { onConflict: "key" });
  if (error) return { erro: erroBD(error, "site_settings") };
  atualizarCatalogo();
  const resumo = resumir(l.linhas);
  return { ok: `Folha ligada. O site já tem ${resumo.total} livros.`, resumo };
}

/** Força o site a reler a folha agora (senão relê sozinho de 5 em 5 minutos). */
export async function atualizarCatalogoAgora(): Promise<Estado> {
  await exigirEditor();
  atualizarCatalogo();
  return { ok: "Pedido feito. O catálogo é relido na próxima visita ao site." };
}

function atualizarCatalogo() {
  revalidatePath("/", "layout");
}
