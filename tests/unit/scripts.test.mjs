import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, existsSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

// Bug: o importador apagava public/obras/ antes de saber se todos os originais
// existiam. Um arquivo renomeado deixava o site sem imagem nenhuma.
test("importador não apaga nada quando falta um original", () => {
  const raiz = mkdtempSync(path.join(tmpdir(), "vda-"));
  try {
    const origem = path.join(raiz, "origem");
    mkdirSync(path.join(origem, "GRAVURAS"), { recursive: true });
    const sentinela = path.join(raiz, "public", "obras", "sentinela.jpg");
    mkdirSync(path.dirname(sentinela), { recursive: true });
    writeFileSync(sentinela, "x");

    const r = spawnSync(process.execPath, [path.resolve("scripts/importar-imagens.mjs")], {
      cwd: raiz,
      env: { ...process.env, ACERVO_ORIGEM: origem },
      encoding: "utf8",
    });

    assert.notEqual(r.status, 0);
    assert.match(r.stderr, /não encontrado/);
    assert.ok(existsSync(sentinela), "public/obras foi apagada");
  } finally {
    rmSync(raiz, { recursive: true, force: true });
  }
});

// Bug: na colisão de nomes o id repetido saía sem normalização ("67.5x135.5-2",
// ou "artista--2" para obra sem medida).
test("ids repetidos continuam no mesmo formato", async () => {
  const { gerarIds } = await import("../../scripts/ids.mjs");
  const volpi = { artista: "Alfredo Volpi", alt: 67.5, larg: 135.5 };
  const semMedida = { artista: "Darel" };
  assert.deepEqual(gerarIds([volpi, volpi, semMedida, semMedida]), [
    "alfredo-volpi-67-5x135-5",
    "alfredo-volpi-67-5x135-5-2",
    "darel",
    "darel-2",
  ]);
});

test("o catálogo gera exatamente os ids publicados", async (t) => {
  const { ORIGEM } = await import("../../scripts/origem.mjs");
  if (!existsSync(ORIGEM)) return t.skip("sem a pasta de originais nesta máquina");
  const { gerarIds } = await import("../../scripts/ids.mjs");
  const { CATALOGO, GRAVURAS } = await import("../../scripts/catalogo.mjs");
  const publicados = JSON.parse(readFileSync("lib/acervo.json", "utf8")).map((w) => w.id);
  assert.deepEqual(gerarIds([...CATALOGO, ...GRAVURAS]), publicados);
});

// Bug: com domínio próprio, o script anunciava o endereço antigo do github.io.
test("endereço anunciado após publicar respeita o domínio próprio", async () => {
  const { urlPublicada } = await import("../../scripts/url-publicada.mjs");
  const remoto = "https://github.com/dono/val-almeida-jr.git";
  assert.equal(urlPublicada(remoto, ""), "https://dono.github.io/val-almeida-jr/");
  assert.equal(urlPublicada("git@github.com:dono/val-almeida-jr.git", ""), "https://dono.github.io/val-almeida-jr/");
  assert.equal(urlPublicada(remoto, "exemplo.com.br"), "https://exemplo.com.br/");
});

// Bug: o campo de busca mostrava dois "x" — o nosso e o nativo do navegador.
test("o botão nativo de limpar a busca está escondido", () => {
  const css = readFileSync("app/globals.css", "utf8");
  assert.match(css, /::-webkit-search-cancel-button\s*\{[^}]*(appearance|display):\s*none/);
});

// Bug: os scripts importam o sharp, que só existia como dependência opcional do Next.
test("sharp está declarado no package.json", () => {
  assert.ok(JSON.parse(readFileSync("package.json", "utf8")).devDependencies.sharp);
});
