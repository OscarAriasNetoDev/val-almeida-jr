"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useLang } from "./LangProvider";
import { Lightbox, type Selecao } from "./modals";
import { artworkSrc, countWorks, workCaption, workLabel, I18N } from "@/lib/data";
import type { Artist, Artwork } from "@/lib/data";

/** Largura de um cartão em cada breakpoint de app/globals.css, por nº de colunas. */
const sizes = (colunas: 3 | 4) =>
  `(max-width: 640px) 92vw, (max-width: 980px) 46vw, ${colunas === 4 ? 22 : 30}vw`;

function ArtworkThumb({
  work,
  onOpen,
  cols,
  priority,
}: {
  work: Artwork;
  onOpen: () => void;
  cols: 3 | 4;
  priority: boolean;
}) {
  const { lang } = useLang();
  const caption = workCaption(work, lang);
  return (
    <button className="thumb" onClick={onOpen}>
      <div className="thumb-frame" style={{ aspectRatio: work.ratio }}>
        <Image className="fill" src={artworkSrc(work)} alt={workLabel(work)} fill sizes={sizes(cols)} priority={priority} />
        {work.sold && <span className="tag-sold">{I18N[lang].soldTag}</span>}
      </div>
      <div className="thumb-meta">
        <div className="t">{workLabel(work)}</div>
        {caption && <div className="l">{caption}</div>}
      </div>
    </button>
  );
}

export function ArtistCard({ artist }: { artist: Artist }) {
  const { lang } = useLang();
  return (
    <Link className="artist" href={`/acervo?artista=${artist.id}`}>
      <div className="artist-portrait">
        <Image className="fit" src={artworkSrc(artist.cover)} alt={workLabel(artist.cover)} fill sizes={sizes(4)} />
      </div>
      <div className="name">{artist.name}</div>
      <div className="role">{countWorks(artist.count, lang)}</div>
    </Link>
  );
}

/** Grade de obras; clicar em uma abre o lightbox, que passeia pela própria grade. */
export function GalleryGrid({
  works,
  cols = 3,
  eager = 0,
}: {
  works: Artwork[];
  cols?: 3 | 4;
  /** quantas obras estão na primeira tela e devem ser pré-carregadas */
  eager?: number;
}) {
  const [selecao, setSelecao] = useState<Selecao | null>(null);
  return (
    <>
      <div className={`grid-works${cols === 4 ? " cols-4" : ""}`}>
        {works.map((w, i) => (
          <ArtworkThumb
            key={w.id}
            work={w}
            cols={cols}
            priority={i < eager}
            onOpen={() => setSelecao({ works, start: i })}
          />
        ))}
      </div>
      {selecao && <Lightbox {...selecao} onClose={() => setSelecao(null)} />}
    </>
  );
}
