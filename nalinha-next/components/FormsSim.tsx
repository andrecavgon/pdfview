"use client";
import { useEffect } from "react";

// Formulários simulados dentro do conteúdo das secções (HTML injectado): mostram só uma confirmação.
export function FormsSim() {
  useEffect(() => {
    const f = (e: Event) => {
      const form = (e.target as Element).closest?.("form.sim-form");
      if (!form) return;
      e.preventDefault();
      const ok = document.createElement("p");
      ok.className = "sim-ok";
      ok.setAttribute("role", "status");
      ok.textContent = form.getAttribute("data-ok") || "Obrigado!";
      form.replaceWith(ok);
    };
    document.addEventListener("submit", f);
    return () => document.removeEventListener("submit", f);
  }, []);
  return null;
}
