"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { Lang } from "@/lib/data";

interface LangContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
}

const LangContext = createContext<LangContextValue | null>(null);

const CHAVE = "vda-lang";

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("pt");

  // Restaura a preferência salva. O try cobre o navegador que bloqueia o
  // armazenamento: ler o localStorage ali lança erro.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CHAVE);
      if (saved === "pt" || saved === "en") setLangState(saved);
    } catch {
      // sem armazenamento, o site abre em português
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
  }, [lang]);

  const setLang = (next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(CHAVE, next);
    } catch {
      // a escolha vale só nesta visita
    }
  };

  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used within LangProvider");
  return ctx;
}
