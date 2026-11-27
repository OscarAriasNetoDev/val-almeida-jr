import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import sharp from "sharp";
import { ARTWORKS, ARTISTS } from "../../lib/data.ts";

test("cada obra tem id único e uma imagem, e cada imagem tem uma obra", () => {
  const ids = ARTWORKS.map((w) => w.id).sort();
  assert.equal(new Set(ids).size, ids.length);
  const imagens = readdirSync("public/obras").map((f) => f.replace(/\.jpg$/, ""));
  assert.deepEqual(imagens.sort(), ids);
});

test("ratio de cada obra bate com a foto", async () => {
  for (const w of ARTWORKS) {
    const { width, height } = await sharp(`public/obras/${w.id}.jpg`).metadata();
    assert.ok(Math.abs(width / height - w.ratio) < 0.003, `${w.id}: ${w.ratio} x ${width / height}`);
  }
});

test("contagem por artista soma o acervo", () => {
  assert.equal(ARTISTS.reduce((soma, a) => soma + a.count, 0), ARTWORKS.length);
});

// Bug: as anotações internas de conferência ("Confirmar se é Arcangelo...") iam
// no JavaScript do site, à vista de qualquer visitante.
test("anotação interna não vai para o site", () => {
  const publicado = readFileSync("lib/data.ts", "utf8") + readFileSync("lib/acervo.json", "utf8");
  assert.doesNotMatch(publicado, /\breview\b|\brevisar\b|Confirmar se|Conferir/);
});
