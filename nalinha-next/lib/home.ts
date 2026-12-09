/**
 * Página inicial: os 12 espaços (slots) fixos. O editor só muda o CONTEÚDO de cada espaço (rubrica, título, texto,
 * imagem e ligação). A estrutura, os tamanhos, os menus, o cabeçalho e o rodapé não se editam.
 */
export type CampoSlot = "tag" | "title" | "text" | "image" | "href";

export type DefSlot = {
  slot: string;
  grupo: string;
  rotulo: string;
  campos: CampoSlot[];
  /** Conteúdo original (o que o site mostra enquanto não houver alteração guardada). "\n" = quebra de linha no título. */
  padrao: { tag: string; title: string; text: string; href: string; image: string | null };
};

const art = (id: string) => `/artigo/${id}/`;

export const SLOTS: DefSlot[] = [
  { slot: "destaque-1", grupo: "Destaques", rotulo: "Destaque à esquerda", campos: ["tag", "title", "text", "image", "href"],
    padrao: { tag: "Livros", title: "O prazer\nde voltar\nàs livrarias", text: "Porque é que os livros continuam a ser um refúgio.", href: art("prazer-de-voltar-as-livrarias"), image: null } },
  { slot: "destaque-2", grupo: "Destaques", rotulo: "Destaque à direita", campos: ["tag", "title", "text", "image", "href"],
    padrao: { tag: "Local", title: "Cascais\ne os livros", text: "Uma cidade que lê,\ndentro e fora das livrarias.", href: art("cascais-e-os-livros"), image: null } },
  { slot: "cartao-1", grupo: "Cartões com foto", rotulo: "Cartão 1", campos: ["tag", "title", "text", "image", "href"],
    padrao: { tag: "Literatura", title: "O regresso\nde Maggie\nO’Farrell", text: "Uma nova história sobre a memória.", href: art("o-regresso-de-maggie-ofarrell"), image: null } },
  { slot: "cartao-2", grupo: "Cartões com foto", rotulo: "Cartão 2", campos: ["tag", "title", "text", "image", "href"],
    padrao: { tag: "Críticas", title: "Dois finalistas\ndo Booker 2025", text: "Uma escolha\nque celebra a diversidade.", href: art("dois-finalistas-do-booker-2025"), image: null } },
  { slot: "cartao-3", grupo: "Cartões com foto", rotulo: "Cartão 3", campos: ["tag", "title", "text", "image", "href"],
    padrao: { tag: "Leitura", title: "A importância\nda leitura hoje", text: "Reflexões sobre uma sociedade pós-literata.", href: art("a-importancia-da-leitura-hoje"), image: null } },
  { slot: "faixa-esquerda", grupo: "Faixa larga", rotulo: "Faixa, lado esquerdo", campos: ["tag", "title", "text", "image", "href"],
    padrao: { tag: "Infanto-juvenil", title: "Histórias\npara todas\nas idades", text: "Da primeira infância aos jovens leitores.", href: art("historias-para-todas-as-idades"), image: null } },
  { slot: "faixa-direita", grupo: "Faixa larga", rotulo: "Faixa, lado direito", campos: ["tag", "title", "text", "image", "href"],
    padrao: { tag: "Livros", title: "Novidades\nde História", text: "Grandes narrativas para compreender o nosso tempo.", href: art("novidades-de-historia"), image: null } },
  { slot: "emais-1", grupo: "E mais…", rotulo: "E mais, 1", campos: ["title", "image", "href"],
    padrao: { tag: "", title: "Feiras do Livro\nem Cascais", text: "", href: art("feiras-do-livro-em-cascais"), image: "/img/feiras.jpg" } },
  { slot: "emais-2", grupo: "E mais…", rotulo: "E mais, 2", campos: ["title", "image", "href"],
    padrao: { tag: "", title: "Sugestões da Equipa", text: "", href: art("sugestoes-da-equipa"), image: "/img/sugestoes.jpg" } },
  { slot: "emais-3", grupo: "E mais…", rotulo: "E mais, 3", campos: ["title", "image", "href"],
    padrao: { tag: "", title: "Notícias do Mundo\nda Literatura", text: "", href: art("noticias-do-mundo-da-literatura"), image: "/img/noticias.jpg" } },
  { slot: "emais-4", grupo: "E mais…", rotulo: "E mais, 4", campos: ["title", "image", "href"],
    padrao: { tag: "", title: "A vida em Cascais\natravés dos livros", text: "", href: art("a-vida-em-cascais-atraves-dos-livros"), image: "/img/vida.jpg" } },
];

export const SLOT_POR_CHAVE: Record<string, DefSlot> = Object.fromEntries(SLOTS.map((s) => [s.slot, s]));

/** Limites de texto, para que o conteúdo caiba sempre no espaço (o tamanho dos cartões não muda). */
export const LIMITES = { tag: 24, title: 70, text: 120 } as const;

/** Cor do texto de cada campo: branco ou preto. Sem valor guardado, vale a cor original do espaço. */
export type Cor = "branco" | "preto";
export const COR_HEX: Record<Cor, string> = { branco: "#fff", preto: "#1c1912" };
export const ehCor = (v: unknown): v is Cor => v === "branco" || v === "preto";
export function corPadrao(slot: string): Cor {
  return slot.startsWith("destaque") || slot === "faixa-direita" || slot.startsWith("emais") ? "branco" : "preto";
}

export type LinhaSlot = {
  slot: string;
  tag: string | null;
  title: string | null;
  text: string | null;
  image_path: string | null;
  href: string | null;
  tag_color?: string | null;
  title_color?: string | null;
  text_color?: string | null;
};

export const COLUNAS_SLOT = "slot,tag,title,text,image_path,href,tag_color,title_color,text_color";
export const COLUNAS_SLOT_BASE = "slot,tag,title,text,image_path,href";

/** Valores que o site mostra: o guardado no editor ou, se não houver, o original. */
export type ConteudoSlot = { tag: string; title: string; text: string; href: string; imagemCaminho: string | null; imagemPadrao: string | null; alterado: boolean; cores: { tag: Cor; title: Cor; text: Cor } };

export function conteudoDoSlot(def: DefSlot, linha: LinhaSlot | null | undefined): ConteudoSlot {
  const cp = corPadrao(def.slot);
  if (!linha) return { ...def.padrao, imagemCaminho: null, imagemPadrao: def.padrao.image, alterado: false, cores: { tag: cp, title: cp, text: cp } };
  const cor = (v?: string | null): Cor => (ehCor(v) ? v : cp);
  return {
    tag: linha.tag ?? def.padrao.tag,
    title: linha.title ?? def.padrao.title,
    text: linha.text ?? def.padrao.text,
    href: linha.href || def.padrao.href,
    imagemCaminho: linha.image_path,
    imagemPadrao: def.padrao.image,
    alterado: true,
    cores: { tag: cor(linha.tag_color), title: cor(linha.title_color), text: cor(linha.text_color) },
  };
}

/** Só caminhos internos do site (começam por "/" e não saem dele). */
export function hrefValido(h: string): boolean {
  return /^\/[A-Za-z0-9\-_\/]*$/.test(h) && !h.includes("//");
}
