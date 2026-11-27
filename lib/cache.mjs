// Por quanto tempo o navegador guarda os arquivos na Cloudflare. Sem isto, ela
// manda o navegador conferir cada arquivo a cada visita. O build escreve estas
// regras em out/_headers.

export const REGRAS_DE_CACHE = [
  // CSS, JS e fontes do Next têm o conteúdo no nome do arquivo: nunca mudam.
  { pasta: "/_next/static/", cache: "public, max-age=31536000, immutable" },
  // A foto de uma obra pode ser trocada mantendo o nome: vale um dia.
  { pasta: "/obras/", cache: "public, max-age=86400" },
];

/** Conteúdo do arquivo _headers da Cloudflare. */
export const arquivoHeaders = () =>
  REGRAS_DE_CACHE.map(({ pasta, cache }) => `${pasta}*\n  Cache-Control: ${cache}\n`).join("\n");
