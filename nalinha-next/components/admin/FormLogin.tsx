"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import { entrar } from "@/app/(admin)/actions";

export function FormLogin() {
  const [estado, acao, aEnviar] = useActionState(entrar, null);
  const palavraPasse = useRef<HTMLInputElement>(null);

  // Não deixamos o React reiniciar o formulário: o e-mail mantém-se depois de um erro; só a palavra-passe é limpa.
  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    startTransition(() => acao(dados));
  }
  useEffect(() => {
    if (estado?.erro && palavraPasse.current) palavraPasse.current.value = "";
  }, [estado]);

  return (
    <form className="adm-form" onSubmit={enviar} noValidate>
      {/* Campo-armadilha: fora do ecrã, fora do teclado e dos leitores de ecrã */}
      <div className="adm-armadilha" aria-hidden="true">
        <label htmlFor="website">Não preencher</label>
        <input id="website" type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      <label htmlFor="email">E-mail</label>
      <input id="email" type="email" name="email" autoComplete="username" required />
      <label htmlFor="password">Palavra-passe</label>
      <input id="password" type="password" name="password" autoComplete="current-password" ref={palavraPasse} required />
      {estado?.erro && <p className="adm-erro" role="alert">{estado.erro}</p>}
      <button type="submit" className="adm-btn" disabled={aEnviar}>{aEnviar ? "A entrar…" : "Entrar"}</button>
    </form>
  );
}
