"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Icon from "./Icon";
import { useLang } from "./LangProvider";
import { useModal } from "./useModal";
import { artworkSrc, techniqueLabel, workLabel, I18N } from "@/lib/data";
import type { Artwork } from "@/lib/data";

/** Obra a ampliar, junto da lista pela qual as setas passeiam. */
export interface Selecao {
  works: Artwork[];
  start: number;
}

export function Lightbox({ works, start, onClose }: Selecao & { onClose: () => void }) {
  const { lang } = useLang();
  const t = I18N[lang];
  const [index, setIndex] = useState(start);
  const ref = useModal(onClose);
  const work = works[index];
  const total = works.length;
  const technique = techniqueLabel(work, lang);

  const andar = (passo: number) => setIndex((i) => (i + passo + total) % total);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") andar(-1);
      if (e.key === "ArrowRight") andar(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div ref={ref} className="overlay" role="dialog" aria-modal="true" aria-label={workLabel(work)} onClick={onClose}>
      <button className="modal-close" onClick={onClose} aria-label={t.close}>
        <Icon name="x" size={20} />
      </button>
      <div className="lb" onClick={(e) => e.stopPropagation()}>
        <div className="lb-stage">
          <div className="lb-art">
            {/* key: cada obra ganha um <img> novo, senão a foto anterior fica na
                tela sob a legenda da seguinte até esta carregar. */}
            <Image
              key={work.id}
              src={artworkSrc(work)}
              alt={workLabel(work)}
              fill
              sizes="(max-width: 980px) 92vw, 62vw"
              priority
            />
          </div>
          {total > 1 && (
            <>
              <button className="lb-nav prev" onClick={() => andar(-1)} aria-label={t.previous}>
                <Icon name="chevron-left" size={18} />
              </button>
              <button className="lb-nav next" onClick={() => andar(1)} aria-label={t.next}>
                <Icon name="chevron-right" size={18} />
              </button>
            </>
          )}
        </div>
        <div className="lb-panel">
          {/* O nome do artista + a medida são o rótulo da obra — não há título próprio. */}
          <h3 className="ti">{workLabel(work)}</h3>
          {work.sold && <span className="tag-sold static">{t.soldTag}</span>}
          {(work.title || technique || work.year) && (
            <dl>
              {work.title && (
                <>
                  <dt>{t.title}</dt>
                  <dd>{work.title}</dd>
                </>
              )}
              {technique && (
                <>
                  <dt>{t.technique}</dt>
                  <dd>{technique}</dd>
                </>
              )}
              {work.year && (
                <>
                  <dt>{t.year}</dt>
                  <dd>{work.year}</dd>
                </>
              )}
            </dl>
          )}
          {work.note && <p className="lb-note">{work.note}</p>}
          {total > 1 && (
            <span className="lb-count">
              {index + 1} / {total}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
