import { copyFile, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

// Inserta la portada prerenderizada en #root y su JSON-LD en <head>.
export function injectLanding(shellHtml, appHtml, structuredData) {
  if (!shellHtml.includes('<div id="root"></div>')) {
    throw new Error("index.html no contiene <div id=\"root\"></div>");
  }
  const jsonLd = JSON.stringify(structuredData).replace(/</g, "\\u003c");
  return shellHtml
    .replace("</head>", `<script type="application/ld+json" id="kyb-structured-data">${jsonLd}</script></head>`)
    .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
}

export async function prerender(distDir = resolve(process.cwd(), "dist"), ssrEntry = resolve(process.cwd(), "dist-ssr/entry-server.js")) {
  if (!existsSync(ssrEntry)) throw new Error(`Falta el paquete SSR: ${ssrEntry}`);
  const indexPath = resolve(distDir, "index.html");
  // spa.html conserva el shell vacío: vercel.json reescribe /app y las demás rutas a él,
  // así esas rutas no muestran la portada antes de que cargue JavaScript.
  await copyFile(indexPath, resolve(distDir, "spa.html"));
  const { render, structuredData } = await import(pathToFileURL(ssrEntry).href);
  const shell = await readFile(indexPath, "utf8");
  await writeFile(indexPath, injectLanding(shell, render(), structuredData), "utf8");
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await prerender();
  console.log("Portada prerenderizada en dist/index.html; shell SPA en dist/spa.html.");
}
