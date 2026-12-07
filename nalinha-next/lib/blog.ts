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

export const COLUNAS_LISTA = "id,category,title,subtitle,author_name,tags,card_variant,created_at,published_at";
export const COLUNAS_COMPLETAS = "id,category,title,subtitle,body,author_name,tags,card_variant,created_at,published_at";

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
  return "Não foi possível falar com a base de dados. Tenta outra vez dentro de instantes.";
}
