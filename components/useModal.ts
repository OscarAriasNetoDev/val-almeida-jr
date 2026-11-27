"use client";

import { useEffect, useRef } from "react";

/**
 * Comportamento de janela sobre a página (lightbox e menu do celular): trava a
 * rolagem, leva o foco para dentro, segura o Tab, fecha com Esc e, ao fechar,
 * devolve o foco a quem abriu. O ref vai no elemento raiz da janela.
 */
export function useModal(onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const fechar = useRef(onClose);

  useEffect(() => {
    fechar.current = onClose;
  });

  useEffect(() => {
    const anterior = document.activeElement as HTMLElement | null;
    const raiz = document.documentElement;
    const focaveis = () => [...(ref.current?.querySelectorAll<HTMLElement>("a[href], button") ?? [])];

    raiz.style.overflow = "hidden";
    focaveis()[0]?.focus();

    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") fechar.current();
      if (e.key !== "Tab") return;
      const itens = focaveis();
      const atual = itens.indexOf(document.activeElement as HTMLElement);
      const passo = e.shiftKey ? -1 : 1;
      e.preventDefault();
      itens.at((atual === -1 ? 0 : atual + passo) % itens.length)?.focus();
    };
    window.addEventListener("keydown", aoTeclar);

    return () => {
      window.removeEventListener("keydown", aoTeclar);
      raiz.style.overflow = "";
      anterior?.focus({ preventScroll: true });
    };
  }, []);

  return ref;
}
