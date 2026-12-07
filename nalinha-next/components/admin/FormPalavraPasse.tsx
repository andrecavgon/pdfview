"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import { alterarPalavraPasse } from "@/app/(admin)/actions";

export function FormPalavraPasse() {
  const [estado, acao, aEnviar] = useActionState(alterarPalavraPasse, null);
  const form = useRef<HTMLFormElement>(null);

  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    startTransition(() => acao(dados));
  }
  // Limpa os campos só depois de o Supabase aceitar a alteração
  useEffect(() => {
    if (estado?.ok) form.current?.reset();
  }, [estado]);

  return (
    <form className="adm-form" ref={form} onSubmit={enviar} noValidate>
      <label htmlFor="atual">Palavra-passe atual</label>
      <input id="atual" name="atual" type="password" autoComplete="current-password" required />
      <label htmlFor="nova">Nova palavra-passe</label>
      <input id="nova" name="nova" type="password" autoComplete="new-password" required minLength={8} />
      <label htmlFor="confirmar">Confirmar nova palavra-passe</label>
      <input id="confirmar" name="confirmar" type="password" autoComplete="new-password" required minLength={8} />
      {estado?.erro && <p className="adm-erro" role="alert">{estado.erro}</p>}
      {estado?.ok && <p className="adm-ok" role="status">{estado.ok}</p>}
      <button type="submit" className="adm-btn" disabled={aEnviar}>{aEnviar ? "A guardar…" : "Alterar palavra-passe"}</button>
    </form>
  );
}
