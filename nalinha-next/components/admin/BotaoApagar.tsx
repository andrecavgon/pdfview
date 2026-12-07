"use client";

import { useActionState } from "react";
import { apagarArtigo } from "@/app/(admin)/actions";

export function BotaoApagar({ id, titulo, voltar }: { id: number; titulo: string; voltar?: boolean }) {
  const [estado, acao, aEnviar] = useActionState(apagarArtigo, null);
  return (
    <form
      action={acao}
      onSubmit={(e) => {
        if (!window.confirm(`Apagar «${titulo}»? Esta ação não pode ser desfeita.`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      {voltar && <input type="hidden" name="voltar" value="lista" />}
      <button type="submit" className="adm-btn adm-btn-perigo" disabled={aEnviar}>{aEnviar ? "A apagar…" : "Apagar"}</button>
      {estado?.erro && <span className="adm-erro" role="alert">{estado.erro}</span>}
    </form>
  );
}
