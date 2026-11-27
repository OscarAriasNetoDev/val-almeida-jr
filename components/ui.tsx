"use client";

import Image from "next/image";
import Icon, { type IconName } from "./Icon";
import { useLang } from "./LangProvider";
import { FACEBOOK_NOME, FACEBOOK_URL, INSTAGRAM_ARROBA, INSTAGRAM_URL, NOME } from "@/lib/contato";
import { I18N, MEDIUMS, asset } from "@/lib/data";
import type { Lang, Medium } from "@/lib/data";

export function Button({
  variant = "primary",
  children,
  onClick,
  icon,
}: {
  variant?: "primary" | "secondary";
  children: React.ReactNode;
  onClick: () => void;
  icon?: IconName;
}) {
  return (
    <button type="button" className={`btn btn-${variant}`} onClick={onClick}>
      {children}
      {icon && <Icon name={icon} size={16} />}
    </button>
  );
}

/** Fileira de botões em que um fica marcado. */
export function Filters<K extends string>({
  options,
  value,
  onChange,
}: {
  options: { key: K; label: string }[];
  value: K;
  onChange: (key: K) => void;
}) {
  return (
    <div className="filters">
      {options.map((o) => (
        <button
          key={o.key}
          type="button"
          className={value === o.key ? "on" : ""}
          aria-pressed={value === o.key}
          onClick={() => onChange(o.key)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export type FiltroMeio = "todas" | Medium;

export const opcoesDeMeio = (lang: Lang): { key: FiltroMeio; label: string }[] => [
  { key: "todas", label: I18N[lang].allFilter },
  ...MEDIUMS.map((m) => ({ key: m, label: I18N[lang].mediums[m] })),
];

/** Wordmark: "dark" para o topo claro, "light" para o rodapé escuro. */
export function Logo({ tone, priority }: { tone: "dark" | "light"; priority?: boolean }) {
  return (
    <Image
      src={asset(`/logo-wordmark-${tone}.png`)}
      alt={`${NOME}, desde 1987`}
      width={720}
      height={184}
      /* sem style inline: a altura vem de .hd-logo img / .ft-logo img no CSS, que
         muda no celular (style inline venceria a folha de estilo) */
      priority={priority}
    />
  );
}

export function SocialLinks({ className = "" }: { className?: string }) {
  return (
    <div className={`social ${className}`}>
      <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label={`Instagram — ${INSTAGRAM_ARROBA}`}>
        <Icon name="instagram" size={18} />
      </a>
      <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" aria-label={`Facebook — ${FACEBOOK_NOME}`}>
        <Icon name="facebook" size={18} />
      </a>
    </div>
  );
}

export function LangToggle() {
  const { lang, setLang } = useLang();
  return (
    <div className="lang">
      <button className={lang === "pt" ? "on" : ""} onClick={() => setLang("pt")} aria-pressed={lang === "pt"}>
        PT
      </button>
      <span className="sep">/</span>
      <button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")} aria-pressed={lang === "en"}>
        EN
      </button>
    </div>
  );
}
