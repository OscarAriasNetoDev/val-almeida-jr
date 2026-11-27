"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Icon from "@/components/Icon";
import { GalleryGrid } from "@/components/cards";
import { Button, Filters, opcoesDeMeio, type FiltroMeio } from "@/components/ui";
import { useLang } from "@/components/LangProvider";
import { ARTISTS, ARTWORKS, HAS_SOLD, I18N, combinaBusca, countWorks, workArea } from "@/lib/data";

type SortKey = "artista" | "maior" | "acervo";
// Sem obra vendida no acervo, o recorte de disponibilidade sai do ar e o filtro
// passa a ser por meio. Marcar vendido: true no catálogo reacende os dois.
type Status = "todas" | "disponiveis" | "vendidas";

/**
 * Obras por lote: jogar o acervo inteiro de uma vez faria o visitante baixar
 * dezenas de megabytes antes de ver qualquer coisa.
 */
const POR_LOTE = 60;

/** O filtro de artista mora no endereço (?artista=id), para o link valer. */
function escolherArtista(id: string) {
  window.history.replaceState(null, "", id ? `?artista=${id}` : window.location.pathname);
}

function Acervo({ artistaDaUrl }: { artistaDaUrl: string }) {
  const { lang } = useLang();
  const pt = lang === "pt";
  const t = I18N[lang];

  // um id que não existe vale como "todos"
  const artist = ARTISTS.some((a) => a.id === artistaDaUrl) ? artistaDaUrl : "";

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Status>("todas");
  const [meio, setMeio] = useState<FiltroMeio>("todas");
  const [sort, setSort] = useState<SortKey>("artista");
  const [lote, setLote] = useState(1);

  const works = useMemo(() => {
    const list = ARTWORKS.filter((w) => {
      if (artist && w.artist !== artist) return false;
      if (status === "vendidas" && !w.sold) return false;
      if (status === "disponiveis" && w.sold) return false;
      if (meio !== "todas" && w.medium !== meio) return false;
      return combinaBusca(w, query);
    });

    return list.sort((a, b) => {
      if (sort === "maior") return workArea(b) - workArea(a);
      if (sort === "artista") {
        return a.artistName.localeCompare(b.artistName, "pt") || workArea(b) - workArea(a);
      }
      return 0; // ordem do acervo
    });
  }, [query, artist, status, meio, sort]);

  // Mudou o filtro, volta ao primeiro lote: senão o visitante continuaria num
  // lote alto sobre uma lista que encolheu.
  useEffect(() => setLote(1), [query, artist, status, meio, sort]);

  const visiveis = works.slice(0, lote * POR_LOTE);
  const faltam = works.length - visiveis.length;

  const limpar = query !== "" || artist !== "" || status !== "todas" || meio !== "todas";

  const filtrosStatus: { key: Status; label: string }[] = [
    { key: "todas", label: t.allFilter },
    { key: "disponiveis", label: t.available },
    { key: "vendidas", label: t.sold },
  ];

  const ordenacoes: { key: SortKey; label: string }[] = [
    { key: "artista", label: pt ? "Artista A–Z" : "Artist A–Z" },
    { key: "maior", label: pt ? "Maiores obras" : "Largest works" },
    { key: "acervo", label: pt ? "Ordem do acervo" : "Collection order" },
  ];

  return (
    <div className="app">
      <Header />
      <main>
        <section className="container-wide acervo-intro">
          <h1 className="serif-title">{pt ? "Acervo completo" : "Full collection"}</h1>
          <p className="lead">
            {pt
              ? "Navegue por todas as obras reunidas pelo escritório. Busque por artista, técnica, medida ou ano, e filtre por meio."
              : "Browse every work gathered by the office. Search by artist, technique, size or year, and filter by medium."}
          </p>
        </section>

        <section className="container-wide acervo-obras">
          {/* Busca por texto */}
          <div className="search-bar">
            <span className="icon">
              <Icon name="search" size={18} />
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={pt ? "Buscar por artista, técnica, medida ou ano…" : "Search by artist, technique, size or year…"}
              aria-label={pt ? "Buscar no acervo" : "Search the collection"}
            />
            {query && (
              <button className="clear" onClick={() => setQuery("")} aria-label={pt ? "Limpar busca" : "Clear search"}>
                <Icon name="x" size={16} />
              </button>
            )}
          </div>

          {/* Meio (ou disponibilidade, quando houver obra vendida) + artista */}
          <div className="acervo-filtros">
            {HAS_SOLD ? (
              <Filters options={filtrosStatus} value={status} onChange={setStatus} />
            ) : (
              <Filters options={opcoesDeMeio(lang)} value={meio} onChange={setMeio} />
            )}
            <label className="select-field">
              <span>{t.artist}</span>
              <select value={artist} onChange={(e) => escolherArtista(e.target.value)}>
                <option value="">{pt ? "Todos os artistas" : "All artists"}</option>
                {ARTISTS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.count})
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Ordenação + contagem */}
          <div className="acervo-toolbar">
            <Filters options={ordenacoes} value={sort} onChange={setSort} />
            <span className="count">
              {faltam > 0 && `${visiveis.length} / `}
              {countWorks(works.length, lang)}
              {limpar && (
                <button
                  className="reset"
                  onClick={() => {
                    setQuery("");
                    escolherArtista("");
                    setStatus("todas");
                    setMeio("todas");
                  }}
                >
                  {pt ? "limpar filtros" : "clear filters"}
                </button>
              )}
            </span>
          </div>

          {works.length > 0 ? (
            <>
              {/* O lightbox recebe só o que está visível, para a seta "próxima"
                  não saltar para uma obra que ainda não carregou. */}
              <GalleryGrid works={visiveis} cols={4} eager={4} />
              {faltam > 0 && (
                <div className="carregar-mais">
                  <Button variant="secondary" onClick={() => setLote((n) => n + 1)}>
                    {pt
                      ? `Carregar mais ${Math.min(faltam, POR_LOTE)} de ${faltam}`
                      : `Load ${Math.min(faltam, POR_LOTE)} more of ${faltam}`}
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state">
              <div className="t">{pt ? "Nenhuma obra encontrada" : "No works found"}</div>
              <div className="s">
                {pt ? "Tente outra busca ou remova os filtros." : "Try another search or clear the filters."}
              </div>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}

function AcervoDaUrl() {
  // artista pode vir da home: /acervo?artista=leda-catunda
  return <Acervo artistaDaUrl={useSearchParams().get("artista") ?? ""} />;
}

export default function AcervoPage() {
  // O fallback é o que vai no HTML estático: o acervo sem filtro de artista.
  return (
    <Suspense fallback={<Acervo artistaDaUrl="" />}>
      <AcervoDaUrl />
    </Suspense>
  );
}
