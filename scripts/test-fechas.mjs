/** Pruebas del calendario: npm run test:fechas */
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import "../assets/js/fechas-especiales.js";

const F = globalThis.AChETIQFechas;
const css = readFileSync(new URL("../assets/css/fechas-especiales.css", import.meta.url), "utf8");

test("Pascua coincide con fechas conocidas", () => {
  for (const f of ["2000-04-23", "2008-03-23", "2011-04-24", "2024-03-31", "2025-04-20", "2026-04-05", "2027-03-28", "2038-04-25"])
    assert.equal(F.pascua(Number(f.slice(0, 4))), f);
});
test("el día es el de Argentina", () => {
  assert.equal(F.hoyEnArgentina(Date.parse("2027-01-01T02:59:00Z")), "2026-12-31");
  assert.equal(F.hoyEnArgentina(Date.parse("2027-01-01T03:00:00Z")), "2027-01-01");
});
test("ninguna celebración se superpone, de 2026 a 2075", () => {
  for (let a = 2026; a <= 2075; a++) {
    const r = F.FECHAS.map((c) => [F.limite(c.desde, a), F.limite(c.hasta, a), c.id]).sort();
    r.forEach(([d, h, id], i) => {
      assert.ok(d <= h, `${id} ${a}`);
      if (i) assert.ok(r[i - 1][1] < d, `${r[i - 1][2]} pisa a ${id} en ${a}`);
    });
  }
});
test("bordes de Navidad y Año Nuevo", () => {
  const id = (f) => F.celebracionDe(f)?.id ?? null;
  assert.equal(id("2026-12-07"), null);
  assert.equal(id("2026-12-08"), "navidad");
  assert.equal(id("2026-12-31"), "navidad");
  assert.equal(id("2027-01-01"), "anio-nuevo");
  assert.equal(id("2027-01-10"), "anio-nuevo");
  assert.equal(id("2027-01-11"), null);
});
test("bordes de Pascuas, las fechas patrias y Halloween", () => {
  const id = (f) => F.celebracionDe(f)?.id ?? null;
  for (const [a, b, c, d, e] of [["2027-03-20", "2027-03-21", "2027-03-29", "2027-03-30", "pascuas"], ["2027-05-18", "2027-05-19", "2027-05-25", "2027-05-26", "mayo"], ["2027-07-02", "2027-07-03", "2027-07-09", "2027-07-10", "julio"], ["2027-10-23", "2027-10-24", "2027-10-31", "2027-11-01", "halloween"]]) {
    assert.deepEqual([a, b, c, d].map(id), [null, e, e, null]);
  }
});
test("los días de duelo van sin adornos", () => {
  for (let a = 2026; a <= 2075; a++) for (const d of F.SIN_ADORNOS) assert.equal(F.celebracionDe(`${a}-${d}`), null);
});
test("el año del saludo cambia solo", () => {
  assert.equal(F.completar("Feliz {anio}", 2031), "Feliz 2031");
  assert.equal(F.completar("{edad} años", 2027), "18 años");
});
test("cada celebración tiene sus dibujos y estilos", () => {
  for (const { id } of F.FECHAS) {
    for (const p of ["cenefa", "cenefa-corta", "trazo", "trazo-tinta", "escena"])
      assert.ok(existsSync(new URL(`../assets/img/fechas/${id}-${p}.svg`, import.meta.url)), `${id}-${p}`);
    assert.ok(css.includes(`[data-fecha="${id}"]`), id);
  }
});

/* Página mínima para arrancar el script como lo haría un navegador. */
/* El selector se prueba encendido, valga lo que valga el ajuste en este repositorio. */
const fuente = readFileSync(new URL("../assets/js/fechas-especiales.js", import.meta.url), "utf8")
  .replace("var SELECTOR_DE_PRUEBA = false;", "var SELECTOR_DE_PRUEBA = true;");
async function abrir(direccion, { canonica = null, bloqueado = false, codigo = fuente } = {}) {
  const { runInNewContext } = await import("node:vm");
  const clases = (n) => String(n.className || "").split(" ");
  const nodo = (tag) => ({ tag, hijos: [], attrs: {}, classList: { add() {}, remove() {} },
    appendChild(h) { h.padre = this; this.hijos.push(h); return h; }, remove() { this.padre?.hijos.splice(this.padre.hijos.indexOf(this), 1); },
    insertAdjacentElement(_, h) { this.padre.appendChild(h); }, scrollIntoView() { this.alaVista = true; },
    setAttribute(k, v) { this.attrs[k] = v; }, getAttribute(k) { return this.attrs[k]; }, removeAttribute(k) { delete this.attrs[k]; }, addEventListener(t, f) { this[`on${t}`] = f; } });
  const body = nodo("body"), head = nodo("head"), html = nodo("html"), ancla = body.appendChild(nodo("section")), memoria = {}, u = new URL(direccion);
  const con = (c) => body.hijos.filter((h) => clases(h).includes(c));
  const corta = () => { throw new Error("bloqueado"); };
  const location = { hostname: u.hostname, search: u.search, href: u.href, assign: corta, reload: corta };
  const history = { state: null, replaceState(a, b, d) { if (bloqueado) corta(); location.href = d; } };
  const ventana = { location, history, URL, URLSearchParams, Intl, Date, Promise, console: { warn() {} }, matchMedia: () => ({ matches: true }), fetch: bloqueado ? corta : () => new Promise(() => {}),
    document: { documentElement: html, head, body, createElement: nodo, createTextNode: (t) => ({ t }), querySelectorAll: () => [...con("fecha-cenefa"), ...con("fecha-saludo")],
      querySelector: (q) => q === ".croma--apertura" ? ancla : q.startsWith("link") ? (canonica && { getAttribute: () => canonica }) : con(q.slice(1))[0] ?? null } };
  Object.defineProperty(ventana, "sessionStorage", { get: () => bloqueado ? corta() : { getItem: (k) => memoria[k] ?? null, setItem: (k, v) => { memoria[k] = v; }, removeItem: (k) => { delete memoria[k]; } } });
  ventana.window = ventana;
  runInNewContext(codigo, ventana);
  head.hijos.forEach((h) => h.onload?.());
  return { selector: con("fecha-vista")[0]?.hijos.find((h) => h.tag === "select"), panel: con("fecha-vista")[0], con, html, location, elegir(v) { this.selector.value = v; this.selector.onchange(); } };
}
const TODAS = ["hoy", ...F.FECHAS.map((c) => c.id), "ninguna"];
const PRUEBA = "https://ingqcautnfrre-lab.github.io/achetiq-lab/";

test("en el repositorio de prueba el selector se ve en cualquier dirección", async () => {
  for (const d of [PRUEBA, "https://rawcdn.githack.com/x/index.html", "https://htmlpreview.github.io/", "https://visor.desconocido.app/a", "http://localhost:8000/", "file:///C:/sitio/index.html"])
    for (const s of ["", "?fecha=2027-08-15", ...TODAS.map((v) => `?fecha=${v}`)]) {
      const p = await abrir(d + s, { canonica: PRUEBA });
      assert.ok(p.selector, d + s);
      assert.deepEqual(p.selector.hijos.map((o) => o.value), TODAS);
      const id = s.replace("?fecha=", "") || "hoy";
      assert.equal(p.selector.value, id.startsWith("20") ? "ninguna" : id);
    }
});
test("cambia en el lugar, aun con la dirección, el almacenamiento y la lectura bloqueados", async () => {
  for (const bloqueado of [false, true]) {
    const p = await abrir("file:///sitio/index.html", { canonica: PRUEBA, bloqueado });
    for (const { id, titulo } of F.FECHAS) {
      p.elegir(id);
      assert.equal(p.html.attrs["data-fecha"], id);
      assert.equal(p.con("fecha-saludo").length, 1, titulo);
      assert.equal(p.con("fecha-cenefa").length, 1);
      assert.ok(p.con("fecha-saludo")[0].alaVista);
    }
    p.elegir("ninguna");
    assert.equal(p.html.attrs["data-fecha"], undefined);
    assert.equal(p.con("fecha-saludo").length + p.con("fecha-cenefa").length, 0);
    assert.equal(p.con("fecha-vista").length, 1, "el selector sigue a la vista");
  }
});
test("en el sitio oficial el selector no aparece solo", async () => {
  const apagado = fuente.replace("var SELECTOR_DE_PRUEBA = true;", "var SELECTOR_DE_PRUEBA = false;");
  for (const s of ["", "?fecha=hoy"]) {
    for (const d of ["https://achetiq.github.io/", "https://www.achetiq.github.io/", "https://ACHETIQ.github.io./"])
      assert.equal((await abrir(d + s)).selector, undefined, d + s);
    /* página oficial abierta en otro lado, y el interruptor apagado */
    assert.equal((await abrir("https://otro.sitio/" + s, { canonica: "https://achetiq.github.io/pages/a" })).selector, undefined);
    assert.equal((await abrir("https://otro.sitio/" + s, { codigo: apagado })).selector, undefined);
  }
});
