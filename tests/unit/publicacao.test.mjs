import { test } from "node:test";
import assert from "node:assert/strict";

/** Carrega o next.config.mjs como se o build rodasse com estas variáveis. */
async function configCom(nome, variaveis) {
  const antes = { ...process.env };
  delete process.env.GITHUB_PAGES;
  delete process.env.SITE_ESTATICO;
  Object.assign(process.env, variaveis);
  try {
    // o sufixo faz o Node avaliar o módulo de novo, com as variáveis atuais
    return await import(`../../next.config.mjs?${nome}`);
  } finally {
    process.env = antes;
  }
}

test("dev e build comum não exportam site estático", async () => {
  const { default: config } = await configCom("comum", {});
  assert.equal(config.output, undefined);
  assert.equal(config.basePath, undefined);
});

test("a Cloudflare recebe o site estático na raiz", async () => {
  const { default: config } = await configCom("raiz", { SITE_ESTATICO: "true" });
  assert.equal(config.output, "export");
  assert.equal(config.images.loader, "custom");
  assert.equal(config.basePath, undefined);
  assert.equal(config.env.NEXT_PUBLIC_BASE_PATH, "");
});

test("GitHub Pages recebe o site estático sob o caminho base", async () => {
  const { default: config, BASE_PATH } = await configCom("pages", { GITHUB_PAGES: "true" });
  assert.equal(config.output, "export");
  assert.equal(config.basePath, BASE_PATH || undefined);
  assert.equal(config.env.NEXT_PUBLIC_BASE_PATH, BASE_PATH);
});

test("o _headers da Cloudflare traz todas as regras de cache", async () => {
  const { REGRAS_DE_CACHE, arquivoHeaders } = await import("../../lib/cache.mjs");
  const texto = arquivoHeaders();
  for (const { pasta, cache } of REGRAS_DE_CACHE) {
    assert.ok(texto.includes(`${pasta}*\n  Cache-Control: ${cache}\n`), pasta);
  }
});
