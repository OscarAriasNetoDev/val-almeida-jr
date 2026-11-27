# Val de Almeida Jr — escritório de arte

Site institucional do escritório de arte **Val de Almeida Jr** (arte moderna e contemporânea desde 1987), implementado a partir do design system de handoff (`_handoff/`).

Estética: minimalismo de galeria — base off-white quente, muito espaço em branco, tipografia serifada (Cormorant Garamond) + sans (Hanken Grotesk), acento único terracota. A obra é a protagonista.

## Stack

- **Next.js 15** (App Router) + **React 19** + **TypeScript**
- CSS com design tokens (sem framework) — `app/globals.css`
- Bilíngue **PT / EN** via contexto de idioma (`components/LangProvider.tsx`)
- **Node 22.18 ou mais novo** (os testes leem o TypeScript direto)

## Páginas

| Rota       | Descrição |
|------------|-----------|
| `/`        | Home de página única: abertura com obra sorteada, artistas do acervo, 12 obras do acervo (filtro por meio, lightbox) e contato. |
| `/acervo`  | Acervo completo: busca por texto (artista, técnica, medida, ano — sem se importar com acentos ou com a forma de escrever a medida), filtro por meio, filtro por artista, ordenação e lightbox. O artista fica no endereço (`?artista=<id>`). |

## Como rodar

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # build de produção
npm start        # servir o build
```

## Testes

```bash
npx playwright install chromium   # só na primeira vez
npm test                          # unitários + navegador
```

- `npm run test:unit` — dados do acervo, busca e scripts (`tests/unit/`).
- `npm run test:e2e` — gera o build estático e abre o site num navegador (`tests/e2e/`), do mesmo jeito que o GitHub Pages serve.

Cada bug corrigido tem um teste, com um comentário dizendo qual era o problema.

## Publicar na Cloudflare

A hospedagem do site é a Cloudflare, no plano gratuito. Ela recebe o site estático na raiz do endereço, gerado por `npm run build:estatico`.

```bash
npm run previa:cloudflare      # testa em http://localhost:8787, sem publicar
npx wrangler login             # só na primeira vez
npm run publicar:cloudflare    # gera o site e publica
```

O endereço sai como `val-almeida-jr.<sua-conta>.workers.dev`. A configuração está em `wrangler.jsonc`.

Para publicar a cada `git push`, conecte o repositório no painel (Workers & Pages) com:

- **Build command:** `npm run build:estatico`
- **Deploy command:** `npx wrangler deploy`

Domínio próprio: adicione o domínio à conta, troque no registro.br os servidores DNS pelos que a Cloudflare indicar e associe o domínio ao Worker (Settings → Domains & Routes).

### Cache

As regras ficam em `lib/cache.mjs`, e o build as escreve em `out/_headers`.

## Prévia para o cliente

O site vai ao ar como página estática no GitHub Pages, servido de uma subpasta:

**https://oscarariasnetodev.github.io/val-almeida-jr/**

Para republicar depois de qualquer mudança:

```bash
npm run publicar-preview
```

O comando gera o build estático em `out/` e o empurra para o branch `gh-pages`, que é de onde o Pages serve. O branch guarda um site pronto, não histórico — cada publicação o reescreve. O GitHub leva cerca de um minuto para refletir.

Detalhes que essa configuração exige (todos já resolvidos, mas bom saber ao mexer):

- **O site roda em subpasta**, então o build usa `basePath`. O `<Link>` do Next aplica isso sozinho, mas o `<Image>` **não**, porque o build usa um loader próprio. Por isso todo caminho de `public/` passa pelo helper `asset()`, em `lib/data.ts`. Se uma imagem nova apontar direto para `/algo.jpg`, ela vai dar 404 na prévia.
- **`out/.nojekyll`** é obrigatório. Sem ele o GitHub Pages passa o site pelo Jekyll, que ignora pastas iniciadas em underscore e derruba todo o `/_next/` — o site sai sem CSS nem JS.
- **Versões reduzidas das obras.** Sem servidor não há otimização na hora, então o build estático gera cada obra em 480, 800 e 1080px (`out/obras/w480/` etc.). As larguras ficam em `lib/miniaturas.mjs`. A foto grande (até 1800px) só é baixada quando a tela precisa.

O `npm run dev` e o `npm run build` continuam sem `basePath` — ele só liga com a variável `GITHUB_PAGES=true`, que o `build:pages` define.

## Ligar um domínio próprio no GitHub Pages

Vale só para o GitHub Pages. Para a Cloudflare, veja a seção de publicação acima.

Hoje o site vive em `oscarariasnetodev.github.io/val-almeida-jr/`. Com domínio próprio ele passa a viver na raiz do domínio, e o `basePath` deixa de existir.

**1. Registrar o domínio.** Em https://registro.br (`.com.br` custa ~R$40/ano e exige CPF ou CNPJ). O ideal é registrar no CNPJ do escritório, não no do desenvolvedor — assim o cliente é dono do próprio endereço.

**2. Apontar o DNS**, no painel do registro.br:

| Tipo | Nome | Valor |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | oscarariasnetodev.github.io. |

Esses são os endereços do GitHub Pages, conferidos em https://api.github.com/meta. A propagação leva de minutos a algumas horas.

**3. Preencher o domínio no código.** Em `next.config.mjs`:

```js
export const DOMINIO = "valalmeidajr.com.br";
```

**4. Publicar:** `npm run publicar-preview`.

O `basePath` some sozinho e o build passa a escrever `out/CNAME`. Esse arquivo é obrigatório e precisa ser reescrito a cada publicação: o branch `gh-pages` é recriado por inteiro toda vez, e sem o CNAME o GitHub desliga o domínio. O `build:pages` cuida disso.

**5. No GitHub**, em Settings → Pages, confirme o domínio e marque *Enforce HTTPS* (o certificado é gratuito e sai sozinho em alguns minutos).

## Estrutura

```
app/
  layout.tsx          fontes, metadata e LangProvider
  globals.css         tokens + estilos de todos os componentes/páginas
  page.tsx            Home
  acervo/page.tsx     Acervo com busca e filtros
components/           Header, Footer, cartões, lightbox e peças comuns
lib/
  acervo.json         as obras (GERADO — não editar à mão)
  data.ts             tipos, textos PT/EN, busca e tudo que se deriva das obras
  contato.ts          nome, endereço, telefones, e-mail, redes e mapa
  miniaturas.mjs      larguras das versões reduzidas
  image-loader.ts     escolhe a versão de cada imagem no build estático
  cache.mjs           regras de cache da hospedagem
scripts/
  catalogo.mjs        arquivo original -> dados da obra (fonte de verdade)
  importar-imagens.mjs gera public/obras/, lib/acervo.json e _pendentes/
  conferir-imagens.mjs auditoria da pasta de originais (só lê)
  gerar-logo.mjs      gera as versões clara e escura da logo
  build-estatico.mjs  build estático (Cloudflare e Pages)
  publicar-preview.mjs publica no GitHub Pages
public/
  obras/              uma imagem por obra
  logo-wordmark-*.png wordmarks
tests/                testes unitários e de navegador
_pendentes/           imagens fora do site (não vai para o Git)
_handoff/             bundle original do design system (não vai para o Git)
```

## Acervo

O conteúdo vem das fotos do escritório, na pasta definida em `scripts/origem.mjs` (hoje `c:/Programação/Val/imagem`; a variável `ACERVO_ORIGEM` troca). Os dados de cada obra estavam **no nome do arquivo**: as pinturas, esculturas e obras sobre papel foram transcritas em `scripts/catalogo.mjs`; as gravuras, na subpasta `GRAVURAS`, são lidas direto do nome (`Artista 70x50cm (2).jpg`).

Convenção das medidas: **altura × largura, em cm** (a terceira medida, quando existe, é a profundidade).

### Adicionar obras novas

1. Coloque a imagem na pasta de originais. Gravura vai em `GRAVURAS/`, com o nome no padrão acima — não precisa de mais nada.
2. Para as demais obras, acrescente uma entrada em `scripts/catalogo.mjs`. Se a obra já foi vendida, marque `vendido: true`.
3. Rode `npm run importar-imagens` e depois `npm test`.

O importador regrava `public/obras/` e `lib/acervo.json`. Lista de artistas, contagens, capas e filtros se atualizam sozinhos.

### Como as obras são rotuladas

O que identifica uma obra é **o nome do artista mais a medida** — `Aldemir Martins, 30 × 40 cm`. É o que `workLabel()` monta, e é o rótulo do card, do lightbox e do texto alternativo da imagem. Título (quando existe), técnica e ano entram numa segunda linha, via `workCaption()`. Sem medida registrada, o rótulo é só o nome do artista.

### Filtro: meio ou disponibilidade

O acervo não registra nenhuma obra como vendida, então o filtro do site é por **meio**. O selo "Vendida" e o recorte Disponíveis/Vendidas continuam no código, presos a `HAS_SOLD` (`lib/data.ts`): ao importar uma obra com `vendido: true`, na página do acervo o filtro por meio dá lugar ao de disponibilidade.

### Obra em destaque na home

É sorteada a cada carregamento, entre as **disponíveis**. O sorteio roda depois da montagem, para o HTML pré-renderizado e o do cliente não divergirem. Por isso o quadro do destaque tem proporção fixa (1:1, com `object-fit: contain`).

### Dados marcados para conferência

O campo `revisar`, em `scripts/catalogo.mjs`, anota dados suspeitos que precisam da confirmação do cliente. Ele fica só ali: não entra no site.
