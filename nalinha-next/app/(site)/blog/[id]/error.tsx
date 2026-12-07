"use client";

export default function ErroArtigo({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="artigo">
      <h1>Não foi possível carregar o artigo</h1>
      <p className="sec-vazio" role="alert">A ligação à base de dados falhou. Tenta outra vez dentro de instantes.</p>
      <p><button type="button" className="adm-btn" onClick={() => reset()}>Tentar outra vez</button></p>
    </section>
  );
}
