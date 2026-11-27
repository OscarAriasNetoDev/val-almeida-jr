import { test, expect } from "@playwright/test";

const contagem = (page) => page.locator(".acervo-toolbar .count");

// Bug: o artista da URL só era lido na montagem. Clicar em "Acervo" no topo
// trocava o endereço mas mantinha o filtro antigo.
test("link Acervo do topo limpa o filtro de artista", async ({ page }) => {
  await page.goto("acervo/?artista=leda-catunda");
  await expect(contagem(page)).toContainText("9 obras", { ignoreCase: true });
  await page.locator(".hd-nav a", { hasText: "Acervo" }).click();
  await expect(contagem(page)).toContainText("335 obras", { ignoreCase: true });
  await expect(page.locator("select")).toHaveValue("");
});

test("escolher artista atualiza o endereço, e limpar filtros também", async ({ page }) => {
  await page.goto("acervo/");
  await page.locator("select").selectOption("tuneu");
  await expect(page).toHaveURL(/\?artista=tuneu$/);
  await expect(contagem(page)).toContainText("6 obras", { ignoreCase: true });
  await page.getByRole("button", { name: "limpar filtros" }).click();
  await expect(page).toHaveURL(/acervo\/$/);
  await expect(contagem(page)).toContainText("335 obras", { ignoreCase: true });
});

// Bug: um id de artista inexistente zerava a lista, com o seletor em "Todos".
test("artista inexistente no endereço mostra o acervo inteiro", async ({ page }) => {
  await page.goto("acervo/?artista=nao-existe");
  await expect(contagem(page)).toContainText("335 obras", { ignoreCase: true });
});

test("busca sem acento e por medida encontra as obras", async ({ page }) => {
  await page.goto("acervo/");
  await page.getByRole("searchbox").fill("antonio bandeira");
  await expect(contagem(page)).toContainText("3 obras", { ignoreCase: true });
  await page.getByRole("searchbox").fill("67,5x135,5");
  await expect(contagem(page)).toContainText("1 obra", { ignoreCase: true });
});

test("mudar o filtro volta ao primeiro lote", async ({ page }) => {
  await page.goto("acervo/");
  await page.getByRole("button", { name: /Carregar mais/ }).click();
  await expect(page.locator(".thumb")).toHaveCount(120);
  await page.getByRole("button", { name: "Gravura", exact: true }).click();
  await expect(page.locator(".thumb")).toHaveCount(60);
});

// Bug: o HTML pré-renderizado de /acervo/ era uma div vazia — tela em branco até
// o JavaScript carregar, e nada para os buscadores lerem.
test("acervo já vem com conteúdo no HTML, mesmo sem JavaScript", async ({ browser, baseURL }) => {
  const contexto = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await contexto.newPage();
  await page.goto("acervo/");
  await expect(page.locator("h1")).toHaveText("Acervo completo");
  await expect(page.locator(".thumb")).toHaveCount(60);
  await contexto.close();
});
