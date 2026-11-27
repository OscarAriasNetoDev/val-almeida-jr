import { test, expect } from "@playwright/test";

const errosDa = (page) => {
  const erros = [];
  page.on("pageerror", (e) => erros.push(e.message));
  page.on("console", (m) => m.type() === "error" && erros.push(m.text()));
  return erros;
};

for (const caminho of ["./", "acervo/"]) {
  test(`${caminho} carrega sem erro e sem arquivo faltando`, async ({ page }) => {
    const erros = errosDa(page);
    page.on("response", (r) => r.status() >= 400 && erros.push(`${r.status()} ${r.url()}`));
    await page.goto(caminho, { waitUntil: "networkidle" });
    expect(erros).toEqual([]);
  });
}

// Bug: ler o localStorage lança SecurityError quando o navegador bloqueia o
// armazenamento. Sem try/catch o site inteiro ficava em branco.
test("armazenamento bloqueado não derruba o site", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("bloqueado", "SecurityError");
      },
    });
  });
  await page.goto("./", { waitUntil: "networkidle" });
  await expect(page.locator("h1")).toHaveText("Arte moderna e contemporânea");
  await page.locator(".hd .lang button", { hasText: "EN" }).click();
  await expect(page.locator("h1")).toHaveText("Modern and contemporary art");
});

// Bug: o ano do rodapé era calculado na hora do build e de novo no navegador.
// Virado o ano, os dois divergiam e o React acusava erro de hidratação.
test("rodapé mostra o ano corrente sem erro de hidratação depois da virada", async ({ page }) => {
  const erros = errosDa(page);
  await page.clock.install({ time: new Date("2031-01-10T12:00:00") });
  await page.goto("./", { waitUntil: "networkidle" });
  await expect(page.locator(".ft-bottom")).toContainText("© 2031");
  expect(erros).toEqual([]);
});

// Bug: o idioma salvo voltava, mas o <html lang> continuava pt-BR.
test("idioma salvo vale também para o <html lang> depois de recarregar", async ({ page }) => {
  await page.goto("./");
  await page.locator(".hd .lang button", { hasText: "EN" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

// Bug: em inglês os filtros, o menu e os botões do lightbox seguiam em português.
test("em inglês não sobra rótulo em português nos controles", async ({ page }) => {
  await page.goto("./");
  await page.locator(".hd .lang button", { hasText: "EN" }).click();
  await expect(page.locator("#acervo .filters button")).toHaveText([
    "All",
    "Painting",
    "Sculpture",
    "Print",
    "Work on paper",
    "Ceramics",
  ]);
  await page.locator("#acervo .thumb").first().click();
  await expect(page.getByRole("button", { name: "Close" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Next" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Previous" })).toBeVisible();
});

// Bug: o cartão de artista era um <button> dentro de um <a> — HTML inválido e
// duas paradas de Tab para o mesmo destino.
test("cartão de artista é um único link, sem botão dentro", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("a button, button a")).toHaveCount(0);
  await page.locator("#artistas .artist").first().click();
  await expect(page).toHaveURL(/acervo\/\?artista=aldemir-martins$/);
});

test("home abre a lista completa de artistas", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("#artistas .artist")).toHaveCount(12);
  await page.getByRole("button", { name: "Ver todos os 73 artistas" }).click();
  await expect(page.locator("#artistas .artist")).toHaveCount(73);
});

// Bug: as grades serviam a foto original (até 1800px) para um cartão de ~300px.
test("miniaturas baixam uma versão reduzida, que existe no build", async ({ page, request }) => {
  await page.goto("acervo/", { waitUntil: "networkidle" });
  const imagem = page.locator(".thumb img").first();
  const usada = await imagem.evaluate((el) => el.currentSrc);
  expect(usada).toMatch(/\/obras\/w\d+\/[a-z0-9-]+\.jpg$/);
  expect((await request.get(usada)).ok()).toBe(true);
});

// Bug: três obras da home eram pré-carregadas, embora fiquem muito abaixo da
// dobra, disputando banda com o destaque e o logo.
test("home não pré-carrega obras que estão abaixo da dobra", async ({ request }) => {
  const html = await (await request.get("./")).text();
  const precarregadas = html.match(/<link[^>]+rel="preload"[^>]+>/g) ?? [];
  expect(precarregadas.filter((tag) => tag.includes("/obras/"))).toEqual([]);
});

// Bug: o atributo sizes usava quebras (720/1080px) diferentes das do CSS
// (640/980px). Entre 641 e 720px, com duas colunas, baixava-se o dobro.
test("em duas colunas a miniatura pedida é a pequena", async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 900 });
  await page.goto("acervo/", { waitUntil: "networkidle" });
  const usada = await page.locator(".thumb img").first().evaluate((el) => el.currentSrc);
  expect(usada).toContain("/obras/w480/");
});

// Bug: os botões do topo rolavam com animação mesmo para quem pede ao sistema
// para reduzir movimento.
test("com movimento reduzido, o botão do topo leva direto à seção", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./", { waitUntil: "networkidle" });
  const topo = await page.evaluate(() => {
    document.querySelector(".hero-actions .btn-primary").click();
    return document.querySelector("#acervo").getBoundingClientRect().top;
  });
  expect(topo).toBeLessThan(200);
});

for (const largura of [360, 1280]) {
  test(`rodapé traz o contato de quem fez o site, legível em ${largura}px`, async ({ page }) => {
    await page.setViewportSize({ width: largura, height: 800 });
    for (const caminho of ["./", "acervo/"]) {
      await page.goto(caminho);
      const link = page.locator('footer a[href="mailto:oscar.arias.netojob@gmail.com"]');
      await expect(link).toHaveText("oscar.arias.netojob@gmail.com");
      const caixa = await link.boundingBox();
      expect(caixa.x).toBeGreaterThanOrEqual(0);
      expect(caixa.x + caixa.width).toBeLessThanOrEqual(largura);
      await expect(link).toHaveCSS("font-size", "12px");
    }
    await page.locator(largura < 640 ? ".hd-burger" : ".hd .lang button >> nth=1").click();
    if (largura < 640) await page.locator(".mmenu .lang button", { hasText: "EN" }).click();
    await expect(page.locator(".ft-dev")).toContainText("Like this website?");
  });
}
