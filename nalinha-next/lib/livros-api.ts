export type Sugestao = { titulo: string; autores: string; editora: string; isbn: string; ano: string };

export function ehIsbn(q: string): string | null {
  const d = q.replace(/[\s-]/g, "");
  return /^(\d{13}|\d{9}[\dXx])$/.test(d) ? d : null;
}

type Volume = { volumeInfo?: { title?: string; subtitle?: string; authors?: string[]; publisher?: string; publishedDate?: string; industryIdentifiers?: { type: string; identifier: string }[] } };

export function lerSugestoes(json: unknown): Sugestao[] {
  const itens = (json as { items?: Volume[] } | null)?.items ?? [];
  const vistos = new Set<string>();
  const out: Sugestao[] = [];
  for (const it of itens) {
    const v = it.volumeInfo;
    if (!v?.title) continue;
    const autores = (v.authors ?? []).join("; ");
    const chave = (v.title + "|" + autores).toLowerCase();
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    const isbn = v.industryIdentifiers?.find((i) => i.type === "ISBN_13")?.identifier ?? v.industryIdentifiers?.[0]?.identifier ?? "";
    out.push({ titulo: v.title, autores, editora: v.publisher ?? "", isbn, ano: (v.publishedDate ?? "").slice(0, 4) });
    if (out.length >= 6) break;
  }
  return out;
}
