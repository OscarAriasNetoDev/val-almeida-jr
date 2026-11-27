// Importa as imagens do acervo para public/obras/ e separa as pendentes.
//
//   npm run importar-imagens
//
// 1. Cada obra do catálogo (scripts/catalogo.mjs) vira public/obras/<id>.jpg,
//    reencodada no tamanho máximo e com a orientação EXIF aplicada.
// 2. Os dados das obras são gravados em lib/acervo.json, que o site lê.
// 3. Toda imagem das pastas de origem que NÃO está no catálogo é copiada para
//    _pendentes/ — são os arquivos sem nome de artista e/ou sem medida no nome.
//    Os originais nunca são movidos nem alterados.

import sharp from "sharp";
import { readdirSync, statSync, mkdirSync, copyFileSync, existsSync, rmSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { CATALOGO, DUPLICADAS, GRAVURAS } from "./catalogo.mjs";
import { ORIGEM } from "./origem.mjs";
import { gerarIds, slugify } from "./ids.mjs";
import { LADO_MAX } from "../lib/miniaturas.mjs";

// As gravuras entram junto: são catalogadas pelo nome do arquivo, não à mão.
const TUDO = [...CATALOGO, ...GRAVURAS];

// Confere tudo antes de apagar qualquer coisa.
const faltando = TUDO.filter((o) => !existsSync(path.join(ORIGEM, o.src)));
if (faltando.length) {
  console.error(`arquivo do catálogo não encontrado:\n  ${faltando.map((o) => o.src).join("\n  ")}`);
  process.exit(1);
}

// Varre a raiz e qualquer subpasta que exista — a organização da pasta de
// origem muda com o tempo, então nada de lista fixa.
const PASTAS = [".", ...readdirSync(ORIGEM).filter((f) => statSync(path.join(ORIGEM, f)).isDirectory())];
const EXT = /\.(jpe?g|png|webp|tiff?)$/i;
const DESTINO = path.join(process.cwd(), "public", "obras");
const DADOS = path.join(process.cwd(), "lib", "acervo.json");
const PENDENTES = path.join(process.cwd(), "_pendentes");

const hashDe = (f) => createHash("sha1").update(readFileSync(f)).digest("hex");

// ---- 1. obras do catálogo ----
rmSync(DESTINO, { recursive: true, force: true });
mkdirSync(DESTINO, { recursive: true });

const usados = new Set();
const registros = [];
const ids = gerarIds(TUDO);

for (const [i, obra] of TUDO.entries()) {
  const id = ids[i];
  const full = path.join(ORIGEM, obra.src);
  usados.add(hashDe(full));

  const img = sharp(full).rotate();
  const md = await img.metadata();
  const girado = md.orientation && md.orientation >= 5;
  const w = girado ? md.height : md.width;
  const h = girado ? md.width : md.height;

  await img
    .resize({ width: LADO_MAX, height: LADO_MAX, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(path.join(DESTINO, `${id}.jpg`));

  // JSON.stringify omite o que está undefined. A nota de conferência (revisar)
  // fica só no catálogo: o que entra aqui é publicado.
  registros.push({
    id,
    artist: slugify(obra.artista),
    artistName: obra.artista,
    title: obra.titulo,
    year: obra.ano,
    technique: obra.tecnica,
    h: obra.alt,
    w: obra.larg,
    d: obra.prof,
    ratio: +(w / h).toFixed(3),
    medium: obra.meio,
    sold: obra.vendido || undefined,
    note: obra.nota,
  });
}

// ---- 2. dados do site, uma obra por linha ----
writeFileSync(DADOS, `[\n${registros.map((r) => `  ${JSON.stringify(r)}`).join(",\n")}\n]\n`);

// ---- 3. pendentes ----
const DUPLICADAS_DIR = path.join(PENDENTES, "fotos-duplicadas");
rmSync(PENDENTES, { recursive: true, force: true });
mkdirSync(DUPLICADAS_DIR, { recursive: true });

const nomesDuplicados = new Set(DUPLICADAS.map((f) => path.basename(f)));
const vistos = new Set(usados);
let nPend = 0;
let nDup = 0;
for (const pasta of PASTAS) {
  const dir = path.join(ORIGEM, pasta);
  for (const base of readdirSync(dir).sort()) {
    const full = path.join(dir, base);
    if (!statSync(full).isFile() || !EXT.test(base)) continue;
    const h = hashDe(full);
    if (vistos.has(h)) continue;
    vistos.add(h);
    // outra foto de uma obra que já está no site vai para uma subpasta própria
    const dup = nomesDuplicados.has(base);
    let destino = path.join(dup ? DUPLICADAS_DIR : PENDENTES, base);
    let n = 2;
    while (existsSync(destino)) {
      const ext = path.extname(base);
      destino = path.join(path.dirname(destino), `${path.basename(base, ext)}-${n++}${ext}`);
    }
    copyFileSync(full, destino);
    if (dup) nDup++;
    else nPend++;
  }
}

// ---- 4. relatório ----
console.log(`obras em public/obras/ e lib/acervo.json: ${registros.length}`);
console.log(`imagens copiadas para _pendentes/: ${nPend}`);
console.log(`fotos repetidas em _pendentes/fotos-duplicadas/: ${nDup}`);
