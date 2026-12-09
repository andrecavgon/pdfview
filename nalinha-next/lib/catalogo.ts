/** Endereço da folha Google do catálogo: só aceitamos folhas do Google (docs.google.com), o que evita pedidos a servidores arbitrários. */
export const CHAVE_CATALOGO = "catalogo_url";

export type UrlFolha = { url: string; abrir: string } | { erro: string };

export function normalizarUrlFolha(entrada: string): UrlFolha {
  const bruto = entrada.trim();
  if (!bruto) return { erro: "Cola o endereço da folha." };
  let u: URL;
  try { u = new URL(bruto); } catch { return { erro: "Isto não parece um endereço. Cola o link completo da folha do Google." }; }
  if (u.protocol !== "https:" || u.hostname !== "docs.google.com" || !u.pathname.startsWith("/spreadsheets/")) {
    return { erro: "O endereço tem de ser de uma folha do Google Sheets (começa por https://docs.google.com/spreadsheets/)." };
  }
  // Folha publicada na web: /spreadsheets/d/e/{chave}/pub?output=csv
  const pub = u.pathname.match(/^\/spreadsheets\/d\/e\/([A-Za-z0-9_-]+)\/pub/);
  if (pub) {
    const csv = new URL(`https://docs.google.com/spreadsheets/d/e/${pub[1]}/pub`);
    csv.searchParams.set("output", "csv");
    const gid = u.searchParams.get("gid");
    if (gid && /^\d+$/.test(gid)) csv.searchParams.set("gid", gid);
    return { url: csv.toString(), abrir: csv.toString().replace("output=csv", "output=html") };
  }
  // Link normal da folha (partilhada a "qualquer pessoa com o link"): exporta o separador como CSV.
  const norm = u.pathname.match(/^\/spreadsheets\/d\/([A-Za-z0-9_-]+)/);
  if (norm) {
    const id = norm[1];
    const gid = (u.hash.match(/gid=(\d+)/)?.[1]) ?? (u.searchParams.get("gid")?.match(/^\d+$/)?.[0]);
    const csv = new URL(`https://docs.google.com/spreadsheets/d/${id}/export`);
    csv.searchParams.set("format", "csv");
    if (gid) csv.searchParams.set("gid", gid);
    return { url: csv.toString(), abrir: `https://docs.google.com/spreadsheets/d/${id}/edit` };
  }
  return { erro: "Não consegui reconhecer o endereço da folha." };
}
