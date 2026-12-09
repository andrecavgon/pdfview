"use server";

import { revalidatePath } from "next/cache";
import { exigirEditor } from "@/lib/auth";
import { ehIsbn, lerSugestoes, type Sugestao } from "@/lib/livros-api";
import { GENEROS } from "@/lib/livros-tipos";
import { getLivros } from "@/lib/livros";
import { norm } from "@/lib/util";

export type EstadoLivro = { erro?: string; ok?: string } | null;

const API = process.env.LIVROS_API_BASE || "https://www.googleapis.com/books/v1/volumes";

/** Sugestões para o preenchimento automático (por título, autor ou ISBN). */
export async function procurarLivros(q: string): Promise<{ erro?: string; itens: Sugestao[] }> {
  await exigirEditor();
  const termo = String(q ?? "").trim().slice(0, 120);
  if (termo.length < 3) return { itens: [] };
  const isbn = ehIsbn(termo);
  const url = new URL(API);
  url.searchParams.set("q", isbn ? `isbn:${isbn}` : termo);
  url.searchParams.set("maxResults", "10");
  url.searchParams.set("printType", "books");
  try {
    const r = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!r.ok) return { erro: "A pesquisa de livros não respondeu. Podes preencher os campos à mão.", itens: [] };
    return { itens: lerSugestoes(await r.json()) };
  } catch {
    return { erro: "A pesquisa de livros não respondeu. Podes preencher os campos à mão.", itens: [] };
  }
}

function urlScript(): string | null {
  const u = process.env.SHEETS_SCRIPT_URL;
  if (!u || !process.env.SHEETS_SCRIPT_TOKEN) return null;
  try {
    const p = new URL(u);
    const local = p.hostname === "127.0.0.1" || p.hostname === "localhost";
    return p.protocol === "https:" || local ? p.toString() : null;
  } catch { return null; }
}

export async function folhaLigada(): Promise<boolean> {
  await exigirEditor();
  return urlScript() !== null;
}

const campo = (f: FormData, n: string, max: number) => String(f.get(n) ?? "").replace(/\s+/g, " ").trim().slice(0, max);

/** Acrescenta um livro à folha Google (através do script) e atualiza o site. */
export async function adicionarLivro(_a: EstadoLivro, f: FormData): Promise<EstadoLivro> {
  await exigirEditor();
  const titulo = campo(f, "titulo", 200), autores = campo(f, "autores", 300), editora = campo(f, "editora", 120);
  const tema = campo(f, "tema", 40), tema2 = campo(f, "tema2", 60);
  if (!titulo) return { erro: "Escreve o título do livro." };
  if (!autores) return { erro: "Escreve o autor (vários autores separados por ponto e vírgula)." };
  if (!GENEROS.some((g) => g.t === tema)) return { erro: "Escolhe o tema." };
  for (const v of [titulo, autores, editora, tema2]) {
    if (/^[=@]/.test(v)) return { erro: "Os campos não podem começar por = ou @." };
  }
  const url = urlScript();
  if (!url) return { erro: "A folha ainda não está ligada ao editor. Segue os passos “Ligar a folha ao editor” nesta página." };

  const existentes = await getLivros();
  if (existentes.some((l) => norm(l.titulo) === norm(titulo) && norm(l.autores) === norm(autores))) {
    return { erro: "Este livro já está no catálogo." };
  }

  let r: Response;
  try {
    r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ token: process.env.SHEETS_SCRIPT_TOKEN, titulo, autores, editora, tema, tema2 }),
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    return { erro: "Não consegui falar com a folha (sem resposta). Tenta outra vez dentro de instantes." };
  }
  let resp: { ok?: boolean; erro?: string } | null = null;
  try { resp = await r.json(); } catch { /* resposta que não é JSON */ }
  if (!resp?.ok) {
    if (resp?.erro && /segredo/i.test(resp.erro)) return { erro: "O segredo do script não coincide com o do site. Confirma SHEETS_SCRIPT_TOKEN e o TOKEN do script." };
    return { erro: "A folha recusou o livro. Confirma que o script está implementado como “Aplicação Web” com acesso para “Qualquer pessoa”." };
  }
  revalidatePath("/", "layout");
  revalidatePath("/dashboard/livros/");
  return { ok: `“${titulo}” foi acrescentado à folha. Aparece no site assim que o Google atualizar a folha publicada (alguns minutos).` };
}
