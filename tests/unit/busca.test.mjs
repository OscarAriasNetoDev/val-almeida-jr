import { test } from "node:test";
import assert from "node:assert/strict";
import { ARTWORKS, combinaBusca, workCaption } from "../../lib/data.ts";

const achar = (consulta) => ARTWORKS.filter((w) => combinaBusca(w, consulta)).map((w) => w.id);

// Bug: a busca comparava texto cru — sem o acento certo, nada aparecia.
test("ignora acentos e maiúsculas", () => {
  assert.equal(achar("antonio bandeira").length, 3);
  assert.deepEqual(achar("GREGORIO"), achar("Gregório"));
  assert.ok(achar("oleo").length > 0);
});

// Bug: a medida só era achada escrita exatamente como "70 × 50".
test("aceita a medida escrita de qualquer jeito", () => {
  const esperado = achar("70 × 50");
  assert.ok(esperado.length > 0);
  for (const jeito of ["70x50", "70 x 50", "70X50", "70x50cm", "70 x 50 cm"]) {
    assert.deepEqual(achar(jeito), esperado, jeito);
  }
  assert.deepEqual(achar("67.5"), ["alfredo-volpi-67-5x135-5"]);
  assert.deepEqual(achar("67,5 x 135,5"), ["alfredo-volpi-67-5x135-5"]);
});

test("número não casa no meio de outro número", () => {
  assert.ok(!achar("00x70").includes("amilcar-de-castro-100x70-2"));
});

// Bug: as palavras tinham de aparecer juntas e na ordem dos campos.
test("várias palavras valem em qualquer ordem", () => {
  assert.deepEqual(achar("volpi têmpera"), ["alfredo-volpi-67-5x135-5"]);
  assert.deepEqual(achar("têmpera volpi"), ["alfredo-volpi-67-5x135-5"]);
});

test("meio pode ser buscado em inglês", () => {
  assert.deepEqual(achar("sculpture"), achar("escultura"));
});

test("consulta vazia devolve tudo", () => {
  assert.equal(achar("   ").length, ARTWORKS.length);
});

// Bug: em inglês a legenda das 295 gravuras continuava "Gravura".
test("legenda traduz a técnica quando ela é o próprio meio", () => {
  const gravura = ARTWORKS.find((w) => w.id === "tuneu-70x70");
  assert.equal(workCaption(gravura, "pt"), "Gravura");
  assert.equal(workCaption(gravura, "en"), "Print");
});
