import { defineConfig } from "@playwright/test";
import { BASE_PATH } from "./next.config.mjs";

const PORTA = 4321;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  reporter: "list",
  // A barra no fim faz os caminhos relativos dos testes ficarem sob o basePath.
  use: { baseURL: `http://localhost:${PORTA}${BASE_PATH}/` },
  webServer: {
    command: "node tests/servidor.mjs",
    url: `http://localhost:${PORTA}${BASE_PATH}/`,
    env: { PORTA: String(PORTA) },
    reuseExistingServer: false,
  },
});
