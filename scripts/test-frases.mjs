/** Pruebas de las frases del día: npm run test:frases */
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import "../assets/js/frase-del-dia.js";

const raiz = new URL("../", import.meta.url);
const { inicio, autores, frases } = JSON.parse(readFileSync(new URL("data/frases.json", raiz), "utf8"));
const { indiceDe } = globalThis.AChETIQFrases;

test("cada frase tiene autor registrado, texto y fuente", () => {
  for (const f of frases) {
    assert.ok(autores[f.autor], f.autor);
    assert.ok(f.texto?.trim() && f.fuente?.trim(), f.texto);
    assert.doesNotMatch(f.texto, /[«»]/, "las comillas las pone la página");
  }
});
test("no hay frases repetidas ni autores sin uso", () => {
  assert.equal(new Set(frases.map((f) => f.texto.toLowerCase())).size, frases.length);
  for (const a of Object.keys(autores)) assert.ok(frases.some((f) => f.autor === a), a);
});
test("nunca el mismo autor dos días seguidos", () => {
  frases.forEach((f, i) => assert.notEqual(f.autor, frases[(i + 1) % frases.length].autor, `posición ${i}`));
});
test("los retratos existen y llevan crédito", () => {
  for (const [id, a] of Object.entries(autores)) {
    if (!a.retrato) continue;
    assert.ok(existsSync(new URL(a.retrato, raiz)), a.retrato);
    assert.ok(a.credito, id);
  }
});
test("una frase por día, y se recorren todas antes de repetir", () => {
  assert.equal(indiceDe(inicio, inicio, frases.length), 0);
  const vistas = new Set();
  for (let i = 0; i < frases.length; i++) vistas.add(indiceDe(new Date(Date.parse(inicio) + i * 864e5).toISOString().slice(0, 10), inicio, frases.length));
  assert.equal(vistas.size, frases.length);
  assert.equal(indiceDe("2026-12-31", inicio, frases.length), frases.length - 1);
});
