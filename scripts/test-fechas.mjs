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
async function abrir(host, search = "") {
  const { runInNewContext } = await import("node:vm");
  const nodo = (tag) => ({ tag, hijos: [], attrs: {}, classList: { add() {}, remove() {} }, appendChild(h) { this.hijos.push(h); return h; }, setAttribute(k, v) { this.attrs[k] = v; }, getAttribute(k) { return this.attrs[k]; }, addEventListener(t, f) { this[`on${t}`] = f; }, insertAdjacentElement() {}, remove() {} });
  const body = nodo("body"), head = nodo("head"), html = nodo("html"), memoria = {};
  const location = { hostname: host, search, href: `https://${host}/index.html${search}`, assign(u) { this.ido = u; } };
  const ventana = { location, URL, URLSearchParams, Intl, Date, console, matchMedia: () => ({ matches: true }), fetch: () => new Promise(() => {}), sessionStorage: { getItem: (k) => memoria[k] ?? null, setItem: (k, v) => { memoria[k] = v; }, removeItem: (k) => { delete memoria[k]; } },
    document: { documentElement: html, head, body, createElement: nodo, createTextNode: (t) => ({ t }), querySelector: () => null } };
  ventana.window = ventana;
  runInNewContext(readFileSync(new URL("../assets/js/fechas-especiales.js", import.meta.url), "utf8"), ventana);
  head.hijos.forEach((h) => h.onload?.());
  const caja = body.hijos.find((h) => h.className === "fecha-vista");
  return { selector: caja?.hijos.find((h) => h.tag === "select"), fecha: html.attrs["data-fecha"], location };
}
test("en los sitios de prueba el selector está siempre, con todas las fechas", async () => {
  for (const host of ["ingqcautnfrre-lab.github.io", "rawcdn.githack.com", "raw.githack.com", "localhost"])
    for (const s of ["", "?fecha=hoy", "?fecha=ninguna", "?fecha=2027-08-15", ...F.FECHAS.map((c) => `?fecha=${c.id}`)]) {
      const { selector, fecha, location } = await abrir(host, s);
      assert.ok(selector, `${host}${s}`);
      assert.deepEqual(selector.hijos.map((o) => o.value), ["hoy", ...F.FECHAS.map((c) => c.id), "ninguna"]);
      const id = s.replace("?fecha=", "") || "hoy";
      assert.equal(selector.value, id.startsWith("20") ? "ninguna" : id);
      if (F.FECHAS.some((c) => c.id === id)) assert.equal(fecha, id);
      if (id === "ninguna") assert.equal(fecha, undefined);
      selector.value = "ninguna"; selector.onchange();
      assert.match(location.ido, /[?]fecha=ninguna$/);
    }
});
test("en el sitio oficial, o en uno desconocido, el selector no aparece solo", async () => {
  for (const host of ["achetiq.github.io", "achetiq.org", "ingqcautnfrre-lab.github.io.otro.com", "githack.com", ""])
    for (const s of ["", "?fecha=hoy"]) assert.equal((await abrir(host, s)).selector, undefined, `${host}${s}`);
});
