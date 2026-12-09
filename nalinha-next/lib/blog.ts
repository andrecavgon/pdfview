/** Tipos, opções do formulário e validação dos artigos do blogue (tabela public.blog_posts). */
export type Post = {
  id: number;
  category: string | null;
  title: string;
  subtitle: string | null;
  body: string;
  author_name: string | null;
  tags: string[];
  card_variant: string | null;
  image_path: string | null;
  created_at: string;
  published_at: string | null;
};

export const RUBRICAS = ["Livros", "Literatura", "Críticas", "Leitura", "Sugestões", "Local", "Expats", "Outras rúbricas"] as const;

export const CARTOES = [
  { valor: "", rotulo: "Nenhum" },
  { valor: "destaque", rotulo: "Destaque" },
  { valor: "foto", rotulo: "Com foto" },
  { valor: "texto", rotulo: "Só texto" },
] as const;

export const COLUNAS_LISTA = "id,category,title,subtitle,author_name,tags,card_variant,image_path,created_at,published_at";
export const COLUNAS_COMPLETAS = "id,category,title,subtitle,body,author_name,tags,card_variant,image_path,created_at,published_at";

/** Mesmas colunas sem image_path, para quando o SQL das imagens (supabase/blog_images.sql) ainda não foi corrido. */
export const semImagem = (colunas: string) => colunas.replace(",image_path", "");

/** O Supabase queixa-se de uma coluna inexistente (a coluna image_path ainda não foi criada). */
export function faltaColunaImagem(erro: { code?: string; message?: string } | null | undefined): boolean {
  if (!erro) return false;
  return /image_path/i.test(erro.message ?? "") && (erro.code === "42703" || erro.code === "PGRST204" || /column|schema cache/i.test(erro.message ?? ""));
}

/* ---------- Imagem de introdução ---------- */
export const IMAGENS_BUCKET = "blog-images";
export const IMAGEM_MAX_BYTES = 5 * 1024 * 1024;
export const IMAGEM_TIPOS = "image/jpeg,image/png,image/webp,image/gif";

/** Endereço público de uma imagem guardada no Supabase Storage (o bucket é público para leitura). */
export function urlImagem(caminho: string | null | undefined): string | null {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!caminho || !base) return null;
  return `${base.replace(/\/$/, "")}/storage/v1/object/public/${IMAGENS_BUCKET}/${caminho.split("/").map(encodeURIComponent).join("/")}`;
}

/** Descobre o tipo verdadeiro pelos primeiros bytes, em vez de confiar no nome ou no tipo que o browser indica. */
export function detetarImagem(b: Uint8Array): { ext: string; mime: string } | null {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" };
  if (b.length > 12 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { ext: "png", mime: "image/png" };
  if (b.length > 12 && b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38) return { ext: "gif", mime: "image/gif" };
  if (b.length > 12 && String.fromCharCode(b[0], b[1], b[2], b[3]) === "RIFF" && String.fromCharCode(b[8], b[9], b[10], b[11]) === "WEBP") return { ext: "webp", mime: "image/webp" };
  return null;
}

/** "poesia, #Cascais ,  livros" → ["poesia","Cascais","livros"] (sem repetidos, sem #). */
export function tratarTags(texto: string): string[] {
  const vistos = new Set<string>();
  const lista: string[] = [];
  for (const bruto of texto.split(/[,;\n]/)) {
    const t = bruto.trim().replace(/^#+/, "").trim();
    if (!t) continue;
    const chave = t.toLowerCase();
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    lista.push(t.slice(0, 40));
  }
  return lista.slice(0, 12);
}

export function tagsParaTexto(tags: string[] | null | undefined): string {
  return (tags ?? []).join(", ");
}

/** O ID tem de ser um inteiro positivo; devolve null para qualquer outra coisa. */
export function lerId(valor: unknown): number | null {
  const s = String(valor ?? "").trim();
  if (!/^[1-9]\d{0,14}$/.test(s)) return null;
  const n = Number(s);
  return Number.isSafeInteger(n) ? n : null;
}

export type DadosArtigo = {
  category: string | null;
  title: string;
  subtitle: string | null;
  body: string;
  author_name: string | null;
  tags: string[];
  card_variant: string | null;
};

export type ResultadoValidacao = { ok: true; dados: DadosArtigo } | { ok: false; erro: string };

/** Valida no servidor o que veio do formulário (título e texto obrigatórios, opções permitidas). */
export function validarArtigo(f: FormData): ResultadoValidacao {
  const texto = (k: string) => String(f.get(k) ?? "").replace(/\r\n/g, "\n");
  const title = texto("title").trim();
  const body = texto("body").trim();
  if (!title) return { ok: false, erro: "Escreve o título do artigo." };
  if (!body) return { ok: false, erro: "Escreve o texto do artigo." };
  if (title.length > 200) return { ok: false, erro: "O título é demasiado comprido (máximo 200 caracteres)." };
  if (body.length > 100000) return { ok: false, erro: "O texto é demasiado comprido." };

  const category = texto("category").trim();
  if (category && !(RUBRICAS as readonly string[]).includes(category)) return { ok: false, erro: "Escolhe uma rubrica da lista." };
  const card = texto("card_variant").trim();
  if (card && !CARTOES.some((c) => c.valor === card)) return { ok: false, erro: "Escolhe um tipo de cartão da lista." };
  const subtitle = texto("subtitle").trim();
  const author = texto("author_name").trim();
  if (subtitle.length > 400) return { ok: false, erro: "O subtítulo é demasiado comprido (máximo 400 caracteres)." };
  if (author.length > 120) return { ok: false, erro: "O nome do autor é demasiado comprido." };

  return {
    ok: true,
    dados: {
      category: category || null,
      title,
      subtitle: subtitle || null,
      body,
      author_name: author || null,
      tags: tratarTags(texto("tags")),
      card_variant: card || null,
    },
  };
}

export function formatarData(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("pt-PT", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Lisbon" });
}

/** Mensagem útil quando a tabela ainda não existe no Supabase. */
export function mensagemErroBD(erro: { code?: string; message?: string } | null | undefined): string {
  const code = erro?.code ?? "";
  const msg = erro?.message ?? "";
  if (code === "42P01" || code === "PGRST205" || /could not find the table|relation .* does not exist/i.test(msg)) {
    return "A tabela blog_posts ainda não existe no Supabase. Corre o SQL do guia (SQL Editor → New query → Run) e tenta outra vez.";
  }
  if (code === "42501" || /row-level security|permission denied/i.test(msg)) {
    return "O Supabase recusou a operação. Confirma que o UID do editor no SQL é o mesmo de BLOG_EDITOR_USER_ID.";
  }
  if (faltaColunaImagem(erro)) {
    return "Falta preparar as imagens no Supabase. Corre o SQL de supabase/blog_images.sql (SQL Editor → New query → Run) e tenta outra vez.";
  }
  return "Não foi possível falar com a base de dados. Tenta outra vez dentro de instantes.";
}
