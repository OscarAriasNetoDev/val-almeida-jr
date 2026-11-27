import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 } });

// Bug: o .mmenu ficava dentro do <header>, que tem backdrop-filter. Isso torna o
// header o bloco de contenção do position: fixed, e o menu saía com 108px de
// altura, com os links sobrepostos ao conteúdo da página.
test("menu do celular cobre a tela inteira", async ({ page }) => {
  await page.goto("./");
  await page.locator(".hd-burger").click();
  const caixa = await page.locator(".mmenu").boundingBox();
  expect(caixa.height).toBe(844);
  expect(caixa.width).toBe(390);
});

test("menu do celular trava a rolagem, fecha com Esc e devolve o foco", async ({ page }) => {
  await page.goto("./");
  await page.locator(".hd-burger").click();
  await expect(page.locator("html")).toHaveCSS("overflow", "hidden");
  await page.keyboard.press("Escape");
  await expect(page.locator(".mmenu")).toHaveCount(0);
  await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
  await expect(page.locator(".hd-burger")).toBeFocused();
});

test("link do menu do celular fecha o menu e leva até a seção", async ({ page }) => {
  await page.goto("./");
  await page.locator(".hd-burger").click();
  await page.locator(".mmenu nav a", { hasText: "Contato" }).click();
  await expect(page.locator(".mmenu")).toHaveCount(0);
  await expect(page.locator("#contato h2")).toBeInViewport();
});

// Bug: no layout de uma coluna o palco do lightbox não tinha altura, a imagem
// (position: absolute) ficava com 0px e a obra simplesmente não aparecia.
test("obra ampliada aparece no celular", async ({ page }) => {
  await page.goto("./");
  await page.locator("#acervo .thumb").first().click();
  const imagem = page.locator(".lb-art img");
  await expect(imagem).toBeVisible();
  await expect.poll(async () => (await imagem.boundingBox()).height).toBeGreaterThan(200);
});

test("botão de fechar não encobre a obra ampliada no celular", async ({ page }) => {
  await page.goto("./");
  await page.locator("#acervo .thumb").first().click();
  await page.waitForTimeout(700); // animação de entrada
  const fechar = await page.locator(".modal-close").boundingBox();
  const caixa = await page.locator(".lb").boundingBox();
  expect(fechar.y + fechar.height).toBeLessThanOrEqual(caixa.y);
});

// Bug: um celular de tela 3x pede ~1076px; acima da maior versão reduzida ele
// baixava a foto original, sem economia nenhuma.
test.describe("tela de alta densidade", () => {
  test.use({ deviceScaleFactor: 3 });
  test("celular 3x também recebe uma versão reduzida", async ({ page }) => {
    await page.goto("acervo/", { waitUntil: "networkidle" });
    const usada = await page.locator(".thumb img").first().evaluate((el) => el.currentSrc);
    expect(usada).toMatch(/\/obras\/w\d+\//);
  });
});
