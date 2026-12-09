import { CartaoHome } from "@/components/CartaoHome";
import { SLOT_POR_CHAVE } from "@/lib/home";
import type { LinhaSlot } from "@/lib/home";

/** Os quatro blocos editáveis da página inicial. Com `editar`, cada espaço abre o seu editor ao clicar. */
export function HomeBlocos({ slots, editar }: { slots: Record<string, LinhaSlot>; editar?: boolean }) {
  const c = (k: string) => <CartaoHome key={k} def={SLOT_POR_CHAVE[k]} linha={slots[k]} editar={editar} />;
  return (
    <>
      <section className="grid hero">{c("destaque-1")}{c("destaque-2")}</section>
      <section className="grid row2">{c("cartao-1")}{c("cartao-2")}{c("cartao-3")}</section>
      <section className="grid row3">{c("faixa-esquerda")}{c("faixa-direita")}</section>
      <section className="emais">
        <div className="head">E mais...</div>
        <div className="thumbs">{["emais-1", "emais-2", "emais-3", "emais-4"].map(c)}</div>
      </section>
    </>
  );
}
