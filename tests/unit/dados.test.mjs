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

// Dados confirmados pelo cliente em 27/11/2026. O pior erro: um Di Cavalcanti
// datado de 1979, três anos depois da morte do artista.
test("dados confirmados pelo cliente", () => {
  const obra = (id) => ARTWORKS.find((w) => w.id === id);

  const di = obra("di-cavalcanti-55x65");
  assert.equal(di.year, undefined);
  assert.equal(di.note, "Década de 1970.");

  const bandeira = ARTWORKS.filter((w) => w.artist === "antonio-bandeira");
  assert.deepEqual(bandeira.map((w) => `${w.h}x${w.w}`).sort(), ["25x35", "25x35", "35x25"]);

  assert.ok(obra("arcangelo-ianelli-100x80"));
  assert.ok(!ARTWORKS.some((w) => w.artistName === "Ianelli"));

  assert.equal(obra("jorge-dos-anjos-300x200x200")?.d, 200);
});
