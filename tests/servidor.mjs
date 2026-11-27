// Serve out/ como o GitHub Pages serve: debaixo do basePath, com index.html por
// pasta. Os testes de navegador rodam contra o mesmo build que vai ao ar.

import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { BASE_PATH } from "../next.config.mjs";

const OUT = path.resolve("out");
const PORTA = Number(process.env.PORTA ?? 4321);
const TIPOS = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".txt": "text/plain",
  ".woff2": "font/woff2",
};

http
  .createServer(async (req, res) => {
    const url = decodeURIComponent(req.url.split("?")[0]);
    if (url.startsWith(BASE_PATH)) {
      let arquivo = path.join(OUT, url.slice(BASE_PATH.length) || "/");
      try {
        if ((await stat(arquivo)).isDirectory()) arquivo = path.join(arquivo, "index.html");
        const corpo = await readFile(arquivo);
        res.writeHead(200, { "content-type": TIPOS[path.extname(arquivo)] ?? "application/octet-stream" });
        return res.end(corpo);
      } catch {
        // cai no 404 abaixo
      }
    }
    res.writeHead(404);
    res.end("404");
  })
  .listen(PORTA);
