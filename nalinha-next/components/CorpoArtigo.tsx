/** Corpo de um artigo do blogue: parágrafos separados por linha em branco; as quebras simples de linha mantêm-se. */
export function CorpoArtigo({ texto }: { texto: string }) {
  const paragrafos = texto.replace(/\r\n/g, "\n").split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  return (
    <div className="art-corpo">
      {paragrafos.map((p, i) => (
        <p key={i} style={{ whiteSpace: "pre-line" }}>{p}</p>
      ))}
    </div>
  );
}
