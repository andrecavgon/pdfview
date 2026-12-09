/** Script do Google (Apps Script) que recebe os livros e os acrescenta à folha. O segredo (TOKEN) tem de ser igual ao SHEETS_SCRIPT_TOKEN do site. */
export const SCRIPT_GOOGLE = `// Na Linha: recebe livros do editor e acrescenta-os a esta folha.
const TOKEN = 'COLA-AQUI-O-MESMO-SEGREDO-DO-SITE';
const SEPARADOR = 0; // 0 = primeiro separador da folha

function norm(t) { return String(t).toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
const ALIAS = { titulo: 'titulo', autores: 'autores', autor: 'autores', editora: 'editora', tema: 'tema', tema2: 'tema2', 'tema secundario': 'tema2' };

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.token !== TOKEN) return saida({ erro: 'Segredo errado.' });
    const folha = SpreadsheetApp.getActive().getSheets()[SEPARADOR];
    const cab = folha.getRange(1, 1, 1, folha.getLastColumn()).getValues()[0].map(function (c) { return ALIAS[norm(c)] || ''; });
    const linha = cab.map(function (c) { return c ? String(d[c] || '') : ''; });
    const alvo = folha.getLastRow() + 1;
    const r = folha.getRange(alvo, 1, 1, linha.length);
    r.setNumberFormat('@'); // texto simples: nunca interpreta fórmulas
    r.setValues([linha]);
    return saida({ ok: true });
  } catch (err) {
    return saida({ erro: String(err) });
  }
}
function saida(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
`;
