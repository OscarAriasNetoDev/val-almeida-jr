import { LADO_MAX, MINIATURAS } from "./lib/miniaturas.mjs";

// O site é publicado como páginas estáticas, em um de dois jeitos:
//
//   npm run build:estatico   na raiz do endereço (Cloudflare)
//   npm run build:pages      numa subpasta, para o GitHub Pages
//
// Exportar estático muda três coisas, que ficam atrás das variáveis ligadas por
// esses comandos para o `npm run dev` continuar rodando normal em
// http://localhost:3000/.
//
//   output: "export"     gera HTML estático em out/, sem servidor
//   images.loader        o otimizador de imagem do Next precisa de servidor; no
//                        lugar dele vão versões reduzidas, geradas no build
//   trailingSlash        /acervo/ vira acervo/index.html

// ---------------------------------------------------------------------------
// DOMÍNIO PRÓPRIO NO GITHUB PAGES (na Cloudflare o domínio é ligado no painel
// dela, e isto não é usado): preencha DOMINIO abaixo e rode
// `npm run publicar-preview`. É só isso — o basePath some sozinho, porque num
// domínio próprio o site fica na raiz, e o build passa a escrever o arquivo
// CNAME que o GitHub Pages exige.
//
// Antes disso o domínio precisa estar registrado e com o DNS apontado (a tabela
// está no README).
// ---------------------------------------------------------------------------
export const DOMINIO = ""; // ex.: "valalmeidajr.com.br"

// Enquanto não há domínio próprio, o site mora numa subpasta
// (usuario.github.io/val-almeida-jr) e precisa de basePath.
export const BASE_PATH = DOMINIO ? "" : "/val-almeida-jr";
const paraPages = process.env.GITHUB_PAGES === "true";
const estatico = paraPages || process.env.SITE_ESTATICO === "true";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    // O basePath é aplicado sozinho em <Link>, mas NÃO no <Image> com loader
    // próprio — o src chega cru. Sem isso as fotos apontariam para /obras/... e
    // dariam 404 na subpasta do Pages. O helper asset(), em lib/data.ts, prefixa
    // os caminhos com esta variável.
    NEXT_PUBLIC_BASE_PATH: paraPages ? BASE_PATH : "",
    // O rodapé precisa partir do mesmo ano no HTML pronto e no navegador.
    NEXT_PUBLIC_ANO_DO_BUILD: String(new Date().getFullYear()),
  },
  ...(paraPages && BASE_PATH && { basePath: BASE_PATH, assetPrefix: BASE_PATH }),
  ...(estatico && {
    output: "export",
    trailingSlash: true,
    images: {
      loader: "custom",
      loaderFile: "./lib/image-loader.ts",
      deviceSizes: [...MINIATURAS, LADO_MAX],
      imageSizes: [],
    },
  }),
};

export default nextConfig;
