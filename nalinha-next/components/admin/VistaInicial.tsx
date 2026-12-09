"use client";

import { useRef } from "react";

/** A página inicial completa, numa janela da largura real do site; a altura ajusta-se ao conteúdo. */
export function VistaInicial() {
  const ref = useRef<HTMLIFrameElement>(null);
  function ajustar() {
    const doc = ref.current?.contentDocument;
    if (ref.current && doc) ref.current.style.height = doc.documentElement.scrollHeight + "px";
  }
  return (
    <iframe
      ref={ref}
      src="/vista-inicial/"
      title="Página inicial"
      className="adm-vista-iframe"
      onLoad={() => { ajustar(); setTimeout(ajustar, 600); setTimeout(ajustar, 2000); }}
    />
  );
}
