import test from "node:test";
import assert from "node:assert/strict";
import { injectLanding } from "./prerender.mjs";

const shell = '<html><head><title>KYB</title></head><body><div id="root"></div></body></html>';

test("inserta el HTML de la portada y un único JSON-LD", () => {
  const html = injectLanding(shell, "<main><h1>KYB</h1></main>", [{ "@type": "Person", name: "<x>" }]);
  assert.match(html, /<div id="root"><main><h1>KYB<\/h1><\/main><\/div>/);
  assert.equal((html.match(/application\/ld\+json/g) ?? []).length, 1);
  assert.match(html, /\\u003cx>/);
});

test("falla si el shell no tiene #root vacío", () => {
  assert.throws(() => injectLanding("<html><head></head><body></body></html>", "", []));
});
