// Build do site estático, em out/.
//
//   npm run build:estatico   para a Cloudflare (site na raiz)
//   npm run build:pages      para o GitHub Pages (--pages)
//
// Além do build normal:
//   1. liga as variáveis que ativam o export em next.config.mjs
//   2. apaga out/ antes, para não sobrar arquivo de um build anterior
//   3. gera as versões reduzidas das obras em out/obras/w<largura>/
//   4. na raiz: escreve out/_headers, as regras de cache da Cloudflare
//   5. no Pages: escreve out/.nojekyll — sem esse arquivo o GitHub Pages passa o
//      site pelo Jekyll, que ignora pastas começadas em underscore e derruba
//      todo o /_next/ (CSS e JS). O site sairia sem estilo nenhum.
//   6. no Pages com domínio próprio: escreve out/CNAME. O GitHub Pages lê esse
//      arquivo a cada publicação; sem ele o domínio é desligado no primeiro
//      publish, porque o branch gh-pages é reescrito por inteiro.

import { spawnSync } from "node:child_process";
import { rmSync, writeFileSync, existsSync, readdirSync, mkdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { DOMINIO } from "../next.config.mjs";
import { MINIATURAS } from "../lib/miniaturas.mjs";
import { arquivoHeaders } from "../lib/cache.mjs";

const OUT = path.join(process.cwd(), "out");
const paraPages = process.argv.includes("--pages");

rmSync(OUT, { recursive: true, force: true });

const build = spawnSync("npx next build", {
  stdio: "inherit",
  env: { ...process.env, SITE_ESTATICO: "true", GITHUB_PAGES: String(paraPages) },
  shell: true,
});

if (build.status !== 0) process.exit(build.status ?? 1);
if (!existsSync(OUT)) {
  console.error("erro: o build terminou mas out/ não existe");
  process.exit(1);
}

const OBRAS = path.join(OUT, "obras");
const fotos = readdirSync(OBRAS).filter((f) => f.endsWith(".jpg"));

for (const largura of MINIATURAS) {
  const destino = path.join(OBRAS, `w${largura}`);
  mkdirSync(destino);
  // em blocos, para não abrir centenas de arquivos de uma vez
  for (let i = 0; i < fotos.length; i += 16) {
    await Promise.all(
      fotos.slice(i, i + 16).map((foto) =>
        sharp(path.join(OBRAS, foto))
          .resize({ width: largura, withoutEnlargement: true })
          .jpeg({ quality: 78, mozjpeg: true })
          .toFile(path.join(destino, foto))
      )
    );
  }
}

if (paraPages) {
  writeFileSync(path.join(OUT, ".nojekyll"), "");
  if (DOMINIO) writeFileSync(path.join(OUT, "CNAME"), `${DOMINIO}\n`);
} else {
  writeFileSync(path.join(OUT, "_headers"), arquivoHeaders());
}

console.log(
  `\nout/ pronto para ${paraPages ? "o GitHub Pages" : "a Cloudflare"} ` +
    `(${fotos.length} obras em ${MINIATURAS.join(", ")}px)`
);
