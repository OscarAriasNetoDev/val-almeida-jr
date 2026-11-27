"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button, Filters, SocialLinks, opcoesDeMeio, type FiltroMeio } from "@/components/ui";
import Icon from "@/components/Icon";
import { ArtistCard, GalleryGrid } from "@/components/cards";
import { Lightbox } from "@/components/modals";
import { useLang } from "@/components/LangProvider";
import { ARTISTS, ARTWORKS, I18N, artworkSrc, countWorks, workCaption, workLabel } from "@/lib/data";
import type { Artwork } from "@/lib/data";
import { EMAIL, ENDERECO, MAPS_EMBED_URL, MAPS_URL, TELEFONES } from "@/lib/contato";

/** Quantas obras a home mostra antes de mandar para o acervo completo. */
const DESTAQUES = 12;

/** Artistas visíveis antes de abrir a lista inteira. */
const ARTISTAS_VISIVEIS = 12;

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ block: "start" });
}

export default function HomePage() {
  const { lang } = useLang();
  // O acervo ainda não registra obras vendidas, então o filtro aqui é por meio.
  const [filtro, setFiltro] = useState<FiltroMeio>("todas");
  const [ampliada, setAmpliada] = useState(false);
  const [todosArtistas, setTodosArtistas] = useState(false);
  const t = I18N[lang];
  const pt = lang === "pt";

  // A obra em destaque é sorteada a cada carregamento, entre as disponíveis.
  // O sorteio roda depois da montagem: no HTML pré-renderizado o destaque ainda
  // não existe, e assim o servidor e o cliente não divergem na hidratação.
  const [heroWork, setHeroWork] = useState<Artwork | null>(null);
  useEffect(() => {
    const disponiveis = ARTWORKS.filter((w) => !w.sold);
    setHeroWork(disponiveis[Math.floor(Math.random() * disponiveis.length)]);
  }, []);

  const artistasVisiveis = todosArtistas ? ARTISTS : ARTISTS.slice(0, ARTISTAS_VISIVEIS);

  const filtradas = ARTWORKS.filter((w) => filtro === "todas" || w.medium === filtro);
  const destaques = filtradas.slice(0, DESTAQUES);

  return (
    <div className="app">
      <Header />
      <main>
        {/* ---------- Hero ---------- */}
        <section className="container-wide home-hero">
          <div>
            <h1 className="serif-title">{t.heroTitle}</h1>
            <div className="lead">
              {t.heroLead.map((paragrafo) => (
                <p key={paragrafo}>{paragrafo}</p>
              ))}
            </div>
            <div className="hero-actions">
              <Button icon="arrow-right" onClick={() => scrollToId("acervo")}>
                {t.nav[1]}
              </Button>
              <Button variant="secondary" onClick={() => scrollToId("artistas")}>
                {t.nav[0]}
              </Button>
            </div>
          </div>
          <div className="hero-feature">
            {/* Proporção fixa: o destaque muda a cada visita e o quadro não pode
                pular de tamanho. A obra usa "contain", então nunca é recortada. */}
            <button
              className="frame"
              onClick={() => setAmpliada(true)}
              disabled={!heroWork}
              aria-label={heroWork ? workLabel(heroWork) : undefined}
            >
              {heroWork && (
                <Image
                  key={heroWork.id}
                  src={artworkSrc(heroWork)}
                  alt={workLabel(heroWork)}
                  fill
                  sizes="(max-width: 640px) 92vw, (max-width: 980px) 420px, 40vw"
                  /* "eager", não "priority": o preload do priority vai no HTML
                     pré-renderizado, e a obra em destaque só é sorteada no cliente. */
                  loading="eager"
                />
              )}
            </button>
            <div className="cap">
              {heroWork && (
                <>
                  <span className="t">{workLabel(heroWork)}</span>
                  <span className="l">{workCaption(heroWork, lang)}</span>
                </>
              )}
            </div>
          </div>
        </section>

        {/* ---------- Artistas ---------- */}
        <section id="artistas" className="band-alt">
          <div className="container-wide sec">
            <div className="sec-head">
              <h2 className="serif-title">{t.featuredArtists}</h2>
              <span className="count">
                {ARTISTS.length} {pt ? "artistas" : "artists"}
              </span>
            </div>
            <div className="grid-artists">
              {artistasVisiveis.map((a) => (
                <ArtistCard key={a.id} artist={a} />
              ))}
            </div>
            {!todosArtistas && (
              <div className="carregar-mais">
                <Button variant="secondary" onClick={() => setTodosArtistas(true)}>
                  {pt ? `Ver todos os ${ARTISTS.length} artistas` : `See all ${ARTISTS.length} artists`}
                </Button>
              </div>
            )}
          </div>
        </section>

        {/* ---------- Acervo ---------- */}
        <section id="acervo" className="container-wide sec">
          <div className="sec-head">
            <h2 className="serif-title">{t.featuredWorks}</h2>
            <Link className="btn btn-ghost" href="/acervo">
              {pt ? "Ver acervo completo" : "See full collection"}
              <Icon name="arrow-right" size={16} />
            </Link>
          </div>
          <div className="filterbar">
            <Filters options={opcoesDeMeio(lang)} value={filtro} onChange={setFiltro} />
            <span className="count">
              {destaques.length} {pt ? "de" : "of"} {countWorks(filtradas.length, lang)}
            </span>
          </div>
          <GalleryGrid works={destaques} />
        </section>

        {/* ---------- Contato ---------- */}
        <section id="contato" className="band-alt">
          <div className="container-wide sec">
            <div className="sec-head">
              <h2 className="serif-title">{t.nav[2]}</h2>
            </div>
            <div className="contact-grid">
              <div className="contact-info">
                <div className="blk">
                  <h4>
                    <Icon name="map-pin" size={15} /> {pt ? "Endereço" : "Address"}
                  </h4>
                  <p>
                    <a href={MAPS_URL} target="_blank" rel="noopener noreferrer">
                      {ENDERECO.linha1} · {ENDERECO.bairro}
                      <br />
                      {ENDERECO.cidade} · {ENDERECO.uf} · {ENDERECO.cep}
                    </a>
                  </p>
                </div>
                <div className="blk">
                  <h4>
                    <Icon name="clock" size={15} /> {pt ? "Horário" : "Hours"}
                  </h4>
                  <p>
                    {t.hours}
                    <br />
                    {t.byAppointment}
                  </p>
                  {/* As redes vêm logo abaixo do horário, sem título próprio. */}
                  <SocialLinks className="contact-social" />
                </div>
                <div className="blk">
                  <h4>
                    <Icon name="mail" size={15} /> {pt ? "E-mail" : "Email"}
                  </h4>
                  <p>
                    <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                  </p>
                </div>
                <div className="blk">
                  <h4>
                    <Icon name="phone" size={15} /> {pt ? "Telefone" : "Phone"}
                  </h4>
                  <p>
                    {TELEFONES.map((tel) => (
                      <a key={tel.href} href={tel.href}>
                        {tel.texto}
                      </a>
                    ))}
                  </p>
                </div>
              </div>
              <div className="map-embed">
                {/* loading="lazy": o mapa é o último bloco da página, não precisa
                    concorrer com as obras no carregamento inicial. */}
                <iframe
                  src={MAPS_EMBED_URL}
                  title={`${pt ? "Mapa" : "Map"} — ${ENDERECO.linha1}, ${ENDERECO.bairro}, ${ENDERECO.cidade}`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
                <a href={MAPS_URL} target="_blank" rel="noopener noreferrer">
                  <Icon name="map-pin" size={14} />
                  {pt ? "Abrir no Google Maps" : "Open in Google Maps"}
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />

      {ampliada && heroWork && <Lightbox works={[heroWork]} start={0} onClose={() => setAmpliada(false)} />}
    </div>
  );
}
