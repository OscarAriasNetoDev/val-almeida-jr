import { test, expect } from "@playwright/test";

const abrir = async (page) => {
  await page.goto("./");
  const miniatura = page.locator("#acervo .thumb").first();
  await miniatura.click();
  return miniatura;
};

// Bug: a página continuava rolando atrás da obra ampliada.
test("lightbox trava a rolagem da página", async ({ page }) => {
  await abrir(page);
  await expect(page.locator("html")).toHaveCSS("overflow", "hidden");
  await page.keyboard.press("Escape");
  await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
});

// Bug: o foco ficava na miniatura, atrás do véu. Quem usa teclado navegava pela
// página escondida, e Enter reabria a primeira obra.
test("lightbox é um diálogo que segura o foco e o devolve ao fechar", async ({ page }) => {
  const miniatura = await abrir(page);
  const dialogo = page.getByRole("dialog");
  await expect(dialogo).toHaveAttribute("aria-modal", "true");
  const focoDentro = () => page.evaluate(() => !!document.activeElement.closest('[role="dialog"]'));
  expect(await focoDentro()).toBe(true);
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press(i % 3 === 2 ? "Shift+Tab" : "Tab");
    expect(await focoDentro()).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(dialogo).toHaveCount(0);
  await expect(miniatura).toBeFocused();
});

test("setas do teclado e botões passam as obras, em círculo", async ({ page }) => {
  await abrir(page);
  const contador = page.locator(".lb-count");
  await expect(contador).toHaveText("1 / 12");
  await page.keyboard.press("ArrowLeft");
  await expect(contador).toHaveText("12 / 12");
  await page.keyboard.press("ArrowRight");
  await expect(contador).toHaveText("1 / 12");
  await page.getByRole("button", { name: "Próxima" }).click();
  await expect(contador).toHaveText("2 / 12");
});

// Bug: o <img> era reaproveitado entre obras, e a foto anterior continuava na
// tela, já com a legenda da obra nova, até a próxima carregar.
test("trocar de obra não deixa a foto anterior sob a legenda nova", async ({ page }) => {
  await abrir(page);
  const imagem = page.locator(".lb-art img");
  await imagem.evaluate((el) => (el.dataset.antiga = "sim"));
  await page.keyboard.press("ArrowRight");
  await expect(imagem).not.toHaveAttribute("data-antiga", "sim");
});
