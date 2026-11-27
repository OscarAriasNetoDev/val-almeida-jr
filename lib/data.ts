// Acervo Val de Almeida Jr — tipos, textos do site e tudo que se deriva das obras.
//
// As obras em si ficam em lib/acervo.json, que é GERADO por
// `npm run importar-imagens` a partir de scripts/catalogo.mjs. Não edite o JSON
// à mão: mude o catálogo e importe de novo.
//
// Em cada obra, h / w / d são as medidas em cm (altura, largura e profundidade,
// esta só nas tridimensionais) e ratio é largura ÷ altura DA FOTO, para o card
// não recortar nada. Campo que o acervo não registra simplesmente não existe.

import registros from "./acervo.json" with { type: "json" };

export type Lang = "pt" | "en";

export type Medium = "Pintura" | "Escultura" | "Gravura" | "Obra sobre papel" | "Cerâmica";

export interface Artwork {
  id: string;
  artist: string;
  artistName: string;
  title?: string;
  year?: number;
  technique?: string;
  h?: number;
  w?: number;
  d?: number;
  ratio: number;
  medium: Medium;
  sold?: boolean;
  /** observação sobre a obra, exibida no lightbox */
  note?: string;
}

export interface Artist {
  id: string;
  name: string;
  count: number;
  /** obra usada como capa do artista */
  cover: Artwork;
}

export const ARTWORKS = registros as Artwork[];

interface I18NEntry {
  nav: [string, string, string];
  heroTitle: string;
  /** Texto de abertura, um item por parágrafo. */
  heroLead: string[];
  featuredWorks: string;
  featuredArtists: string;
  allFilter: string;
  available: string;
  sold: string;
  /** rótulo do selo no card de uma obra vendida (singular) */
  soldTag: string;
  year: string;
  technique: string;
  title: string;
  artist: string;
  works: [string, string];
  /** nome de cada meio, na ordem em que os filtros aparecem */
  mediums: Record<Medium, string>;
  close: string;
  previous: string;
  next: string;
  hours: string;
  byAppointment: string;
}

export const I18N: Record<Lang, I18NEntry> = {
  pt: {
    nav: ["Artistas", "Acervo", "Contato"],
    heroTitle: "Arte moderna e contemporânea",
    heroLead: [
      "No mercado desde 1987, o escritório Val de Almeida Jr. mantém um importante acervo com nomes da arte moderna e contemporânea. E sempre atento a novos e jovens talentos.",
      "Além de pinturas e desenhos, temos um grande acervo de gravuras dos principais artistas brasileiros.",
      "Realizamos catalogação e avaliação de coleções públicas e privadas.",
    ],
    featuredWorks: "Acervo",
    featuredArtists: "Artistas do acervo",
    allFilter: "Todas",
    available: "Disponíveis",
    sold: "Vendidas",
    soldTag: "Vendida",
    year: "Ano",
    technique: "Técnica",
    title: "Título",
    artist: "Artista",
    works: ["obra", "obras"],
    mediums: {
      Pintura: "Pintura",
      Escultura: "Escultura",
      Gravura: "Gravura",
      "Obra sobre papel": "Obra sobre papel",
      Cerâmica: "Cerâmica",
    },
    close: "Fechar",
    previous: "Anterior",
    next: "Próxima",
    hours: "Segunda a sexta · 10h – 17h",
    byAppointment: "Visitas com agendamento",
  },
  en: {
    nav: ["Artists", "Collection", "Contact"],
    heroTitle: "Modern and contemporary art",
    heroLead: [
      "In business since 1987, the Val de Almeida Jr. office holds a significant collection of names from modern and contemporary art — and keeps a close eye on new and young talent.",
      "Beyond paintings and drawings, we hold a large collection of prints by leading Brazilian artists.",
      "We carry out the cataloguing and appraisal of public and private collections.",
    ],
    featuredWorks: "Collection",
    featuredArtists: "Artists in the collection",
    allFilter: "All",
    available: "Available",
    sold: "Sold",
    soldTag: "Sold",
    year: "Year",
    technique: "Technique",
    title: "Title",
    artist: "Artist",
    works: ["work", "works"],
    mediums: {
      Pintura: "Painting",
      Escultura: "Sculpture",
      Gravura: "Print",
      "Obra sobre papel": "Work on paper",
      Cerâmica: "Ceramics",
    },
    close: "Close",
    previous: "Previous",
    next: "Next",
    hours: "Mon–Fri · 10am – 5pm",
    byAppointment: "Visits by appointment",
  },
};

// ---- derivados ----

/** "1 obra", "12 obras". */
export const countWorks = (n: number, lang: Lang) => `${n} ${I18N[lang].works[n === 1 ? 0 : 1]}`;

/**
 * Prefixa um caminho de public/ com o basePath do build.
 *
 * Em desenvolvimento a variável é vazia e nada muda. Na prévia do GitHub Pages,
 * que roda numa subpasta, ela vale "/val-almeida-jr". É preciso fazer isso à
 * mão porque o <Image> do Next não aplica basePath quando o build usa um loader
 * próprio — ver o comentário em next.config.mjs.
 */
export const asset = (caminho: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${caminho}`;

/** Caminho da imagem da obra dentro de public/. */
export const artworkSrc = (work: Artwork) => asset(`/obras/${work.id}.jpg`);

/**
 * "130 × 100 cm" — ou "50 × 30 × 30 cm" nas tridimensionais.
 * Devolve null quando o acervo ainda não registra a medida da obra.
 */
export function dimLabel(work: Artwork): string | null {
  if (work.h == null || work.w == null) return null;
  const partes = work.d != null ? [work.h, work.w, work.d] : [work.h, work.w];
  // decimal com vírgula: 67,5 × 135,5 cm
  return `${partes.map((n) => String(n).replace(".", ",")).join(" × ")} cm`;
}

/**
 * Rótulo da obra: "Aldemir Martins, 30 × 40 cm".
 * As obras do acervo não têm título próprio — o nome do artista e a medida
 * são o que as identifica, como nos nomes dos arquivos originais. Sem medida
 * registrada, o rótulo é só o nome do artista.
 */
export function workLabel(work: Artwork): string {
  const medida = dimLabel(work);
  return medida ? `${work.artistName}, ${medida}` : work.artistName;
}

/** A técnica, traduzida quando ela é só o nome do meio (caso das gravuras). */
export const techniqueLabel = (work: Artwork, lang: Lang) =>
  work.technique === work.medium ? I18N[lang].mediums[work.medium] : work.technique;

/** Segunda linha: título, técnica e ano — só o que existir. Pode ser vazia. */
export const workCaption = (work: Artwork, lang: Lang) =>
  [work.title, techniqueLabel(work, lang), work.year].filter(Boolean).join(" · ");

/**
 * Área da obra em cm², para ordenar por tamanho.
 * Obra sem medida registrada vai para o fim da lista.
 */
export const workArea = (work: Artwork) =>
  work.h != null && work.w != null ? work.h * work.w : -1;

/** Sem acentos nem maiúsculas, e com toda medida na forma "67.5x135.5". */
const normalizar = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/×/g, "x")
    .replace(/(\d),(?=\d)/g, "$1.")
    .replace(/(\d)\s*x\s*(?=\d)/g, "$1x")
    .replace(/(\d)\s*cm\b/g, "$1 cm");

/** A obra atende à busca quando contém todas as palavras, em qualquer ordem. */
export function combinaBusca(work: Artwork, consulta: string): boolean {
  const termos = normalizar(consulta).split(/\s+/).filter(Boolean);
  if (termos.length === 0) return true;
  const texto = normalizar(
    [
      work.artistName,
      work.title,
      work.technique,
      work.year,
      work.medium,
      I18N.en.mediums[work.medium],
      dimLabel(work),
      work.note,
    ]
      .filter(Boolean)
      .join(" ")
  );
  // Número só casa a partir do começo: "00x70" não pode achar "100x70".
  return termos.every((termo) =>
    /^\d[\dx.]*$/.test(termo)
      ? new RegExp(`(?<![\\d.])${termo.replace(/\./g, "\\.")}`).test(texto)
      : texto.includes(termo)
  );
}

/** Artistas do acervo, em ordem alfabética, com capa e contagem de obras. */
export const ARTISTS: Artist[] = Object.values(
  ARTWORKS.reduce<Record<string, Artist>>((acc, work) => {
    const atual = acc[work.artist];
    if (!atual) {
      acc[work.artist] = { id: work.artist, name: work.artistName, count: 1, cover: work };
      return acc;
    }
    atual.count += 1;
    // prefere uma obra disponível como capa
    if (atual.cover.sold && !work.sold) atual.cover = work;
    return acc;
  }, {})
).sort((a, b) => a.name.localeCompare(b.name, "pt"));

/** Só os meios que existem no acervo, para não gerar filtro vazio. */
export const MEDIUMS = (Object.keys(I18N.pt.mediums) as Medium[]).filter((m) =>
  ARTWORKS.some((w) => w.medium === m)
);

/** Há alguma obra marcada como vendida? O filtro de disponibilidade só
 *  aparece quando houver — hoje o acervo não registra nenhuma. */
export const HAS_SOLD = ARTWORKS.some((w) => w.sold);
