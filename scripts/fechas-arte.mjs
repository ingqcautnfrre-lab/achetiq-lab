#!/usr/bin/env node
/**
 * fechas-arte — dibuja las ilustraciones de las fechas especiales.
 *
 * Uso:  node scripts/fechas-arte.mjs
 * Sale: assets/img/fechas/<fecha>-<pieza>.svg
 *
 * Piezas por fecha
 *   cenefa        guirnalda del Inicio (mosaico de 480 × 96, se repite a lo ancho)
 *   cenefa-corta  la misma idea en 30 px, para las páginas interiores
 *   trazo         cromatograma de la portada, vestido para la fecha (1000 × 320)
 *   escena        ilustración del saludo del Inicio (640 × 440)
 *
 * Todo es dibujo propio, sin archivos de terceros. Los colores son los de
 * tokens.css más un rojo festivo. Determinista: el azar usa semilla fija.
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "assets", "img", "fechas");
mkdirSync(OUT, { recursive: true });

export const C = {
  cob50: "#EFF4FC", cob100: "#D8E5FD", cob300: "#8AABE7", cob500: "#3463BC", cob700: "#1344A5", cob900: "#0B2964", cob950: "#091C41",
  mau50: "#FBF1FC", mau100: "#F3DBF6", mau300: "#DDA3E6", mau500: "#A347B2", mau700: "#7C228A", mau900: "#4A1254", mau950: "#320A3A",
  vir50: "#E9F7F1", vir100: "#C8EDDD", vir300: "#6FCBA8", vir600: "#0C7A58", vir700: "#0A6248", vir900: "#073F2F", vir950: "#052A20",
  amb50: "#FEF5E4", amb100: "#FCE5BC", amb300: "#F6C25B", amb400: "#F2AC2E", amb700: "#7A4A00", amb900: "#472A00",
  rojo: "#D8434E", rojoClaro: "#F08A8F", blanco: "#FFFFFF", tinta: "#131720",
};

/* ── utilidades ─────────────────────────────────────────────── */
const n = (x) => String(Math.round(x * 10) / 10);
function azar(semilla) {
  let s = semilla >>> 0;
  return () => ((s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0), (s >>> 8) / 16777216);
}
const svg = (w, h, cuerpo, extra = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"${extra}>${cuerpo}</svg>\n`;
const guardar = (nombre, texto) => writeFileSync(join(OUT, nombre + ".svg"), texto);
const circ = (x, y, r, f, o = "") => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}"${o}/>`;
const linea = (d, c, w, o = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o}/>`;
const forma = (d, f, o = "") => `<path d="${d}" fill="${f}"${o}/>`;

/* Estrella de p puntas. */
function estrella(x, y, R, r, p, f, o = "") {
  let d = "";
  for (let i = 0; i < p * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / p, q = i % 2 ? r : R;
    d += (i ? "L" : "M") + n(x + q * Math.cos(a)) + " " + n(y + q * Math.sin(a));
  }
  return forma(d + "Z", f, o);
}

/* Matraz de fondo redondo colgado del cuello: la «bolita». */
function matraz(x, y, r, color, nivel = 0.62, trazo = C.blanco) {
  const cuello = r * 0.36, alto = r * 0.72, cy = y + alto + r * 0.92;
  const h = r * 0.9, ys = cy + h * (1 - 2 * nivel), dx = Math.sqrt(Math.max(0, h * h - (ys - cy) ** 2));
  const mayor = nivel > 0.5 ? 1 : 0;
  return (
    circ(x, cy, r, C.blanco, ' fill-opacity="0.22"') +
    forma(`M${n(x - dx)} ${n(ys)}A${n(h)} ${n(h)} 0 ${mayor} 0 ${n(x + dx)} ${n(ys)}Z`, color) +
    circ(x + r * 0.22, cy + r * 0.3, r * 0.11, C.blanco, ' fill-opacity="0.55"') +
    circ(x - r * 0.12, cy + r * 0.52, r * 0.08, C.blanco, ' fill-opacity="0.45"') +
    linea(`M${n(x - cuello)} ${n(y + 1)}V${n(cy - Math.sqrt(r * r - cuello * cuello))}A${n(r)} ${n(r)} 0 1 0 ${n(x + cuello)} ${n(cy - Math.sqrt(r * r - cuello * cuello))}V${n(y + 1)}`, trazo, n(Math.max(1.2, r * 0.09)), ' stroke-opacity="0.92"') +
    linea(`M${n(x - cuello - r * 0.12)} ${n(y)}H${n(x + cuello + r * 0.12)}`, trazo, n(Math.max(1.6, r * 0.15))) +
    linea(`M${n(x - r * 0.6)} ${n(cy - r * 0.12)}A${n(r * 0.62)} ${n(r * 0.62)} 0 0 1 ${n(x - r * 0.25)} ${n(cy - r * 0.57)}`, C.blanco, n(Math.max(1, r * 0.1)), ' stroke-opacity="0.8"')
  );
}

/* Pico cromatográfico con cola (gaussiana bilateral). */
const pico = (x, c, a, b, h, e = 2) => h * Math.exp(-0.5 * Math.abs((x - c) / (x < c ? a : b)) ** e);
function area(c, a, b, h, f, op, e = 2, base = 320) {
  let d = "", x0 = c - a * 4, x1 = Math.min(1000, c + b * 4.2);
  for (let x = x0; x <= x1; x += 6) d += (d ? "L" : "M") + n(x) + " " + n(base - pico(x, c, a, b, h, e));
  return forma(`M${n(x0)} ${base}L${d.slice(1)}L${n(x1)} ${base}Z`, f, ` fill-opacity="${op}"`);
}
/* Mismos picos que cromatograma.svg: [centro, σ izq., σ der., altura]. */
const PICOS = [[250, 34, 44, 150], [406, 42, 56, 262], [590, 48, 66, 196], [804, 60, 78, 120]];
function trazoTotal(color, op = 0.9, e = 2) {
  let d = "";
  for (let x = 0; x <= 1000; x += 5) d += (x ? "L" : "M") + x + " " + n(318 - PICOS.reduce((s, p) => s + pico(x, ...p, e), 0));
  return linea(d, color, 3, ` stroke-opacity="${op}"`);
}

/* ── NAVIDAD ────────────────────────────────────────────────── */
/* Adornos con guardas. Formas: esfera, gota (ampolla de decantación),
   cristal (octaedro). `a` es el color de base, `b` el de la guarda y
   `d` el del detalle. Se cuelgan por su punto superior (x, y). */
function adorno(tipo, x, y, r, a, b, d, met = C.amb300) {
  const g = Math.max(1, r * 0.09);
  const gorro = (yy) => forma(`M${n(x - r * 0.24)} ${n(yy)}h${n(r * 0.48)}v${n(r * 0.26)}h${n(-r * 0.48)}z`, met) + `<circle cx="${n(x)}" cy="${n(yy - r * 0.09)}" r="${n(r * 0.13)}" fill="none" stroke="${met}" stroke-width="${n(g)}"/>`;
  const zig = (cy, w, h, q, c, gr) => { let q0 = ""; for (let i = 0; i <= q; i++) q0 += (i ? "L" : "M") + n(x - w + (2 * w * i) / q) + " " + n(cy + (i % 2 ? -h : h)); return linea(q0, c, n(gr)); };
  const rombos = (cy, w, q, c, k = 0.2) => { let q0 = ""; for (let i = 0; i < q; i++) { const t = (i + 0.5) / q * 2 - 1, px = x + w * Math.sin(t * 1.35) / Math.sin(1.35), e = r * k * Math.cos(t * 0.95); q0 += `M${n(px)} ${n(cy - r * k * 1.35)}l${n(e)} ${n(r * k * 1.35)}l${n(-e)} ${n(r * k * 1.35)}l${n(-e)} ${n(-r * k * 1.35)}z`; } return forma(q0, c); };
  if (tipo === "esfera") {
    const cy = y + r * 1.3, m = (dy) => Math.sqrt(1 - dy * dy) * r;
    const franja = (d0, d1, c) => forma(`M${n(x - m(d0))} ${n(cy + d0 * r)}Q${n(x)} ${n(cy + d0 * r + r * 0.22)} ${n(x + m(d0))} ${n(cy + d0 * r)}A${n(r)} ${n(r)} 0 0 1 ${n(x + m(d1))} ${n(cy + d1 * r)}Q${n(x)} ${n(cy + d1 * r + r * 0.22)} ${n(x - m(d1))} ${n(cy + d1 * r)}A${n(r)} ${n(r)} 0 0 1 ${n(x - m(d0))} ${n(cy + d0 * r)}Z`, c);
    return circ(x, cy, r, a) + franja(-0.34, 0.3, b) + rombos(cy + r * 0.1, r * 0.78, 5, d) + zig(cy - r * 0.52, r * 0.62, r * 0.08, 8, d, g) + zig(cy + r * 0.66, r * 0.56, r * 0.08, 8, d, g) +
      linea(`M${n(x - r * 0.72)} ${n(cy - r * 0.42)}A${n(r * 0.84)} ${n(r * 0.84)} 0 0 1 ${n(x - r * 0.3)} ${n(cy - r * 0.78)}`, C.blanco, n(g * 1.3), ' stroke-opacity="0.75"') + gorro(y + r * 0.12);
  }
  if (tipo === "gota") {
    const cy = y + r * 1.05, P = (k) => `M${n(x)} ${n(cy - r * 0.95)}C${n(x + r * 0.95 * k)} ${n(cy - r * 0.9)} ${n(x + r * 1.05 * k)} ${n(cy + r * 0.35)} ${n(x + r * 0.42 * k)} ${n(cy + r * 1.0)}C${n(x + r * 0.2 * k)} ${n(cy + r * 1.3)} ${n(x + r * 0.1 * k)} ${n(cy + r * 1.5)} ${n(x)} ${n(cy + r * 1.95)}C${n(x - r * 0.1 * k)} ${n(cy + r * 1.5)} ${n(x - r * 0.2 * k)} ${n(cy + r * 1.3)} ${n(x - r * 0.42 * k)} ${n(cy + r * 1.0)}C${n(x - r * 1.05 * k)} ${n(cy + r * 0.35)} ${n(x - r * 0.95 * k)} ${n(cy - r * 0.9)} ${n(x)} ${n(cy - r * 0.95)}Z`;
    return forma(P(1), a) + forma(P(0.62), b) + forma(P(0.26), a) + rombos(cy, r * 0.62, 3, d, 0.19) +
      linea(`M${n(x - r * 0.24)} ${n(cy + r * 1.36)}h${n(r * 0.48)}`, met, n(g * 1.8)) + circ(x + r * 0.3, cy + r * 1.36, r * 0.11, met) + gorro(y);
  }
  /* cristal */
  const c0 = y + r * 1.45, A = r * 1.28;
  return forma(`M${n(x)} ${n(c0 - A)}L${n(x + r * 0.86)} ${n(c0)}L${n(x)} ${n(c0 + A)}L${n(x - r * 0.86)} ${n(c0)}Z`, a) + forma(`M${n(x)} ${n(c0 - A)}L${n(x + r * 0.3)} ${n(c0)}L${n(x)} ${n(c0 + A)}L${n(x - r * 0.42)} ${n(c0)}Z`, b) +
    linea(`M${n(x - r * 0.86)} ${n(c0)}H${n(x + r * 0.86)}`, d, n(g)) + rombos(c0, 0.01, 1, d, 0.26) + gorro(c0 - A - r * 0.12);
}
/* Catenaria entre anclajes cada `paso`, con flecha `f`. */
const comba = (x, paso, f, y0) => { const t = (((x / paso) % 1) + 1) % 1; return y0 + f * 4 * t * (1 - t); };
function pino(w, paso, f, y0, largo, semilla) {
  const r = azar(semilla), tonos = [C.vir900, C.vir700, C.vir600];
  const capas = tonos.map(() => "");
  for (let x = 0; x < w; x += 2.2) {
    const k = Math.floor(r() * 3), y = comba(x - 80, paso, f, y0), a = (r() - 0.5) * 2.5 + (r() > 0.5 ? Math.PI / 2 : -Math.PI / 2) * 0.9;
    const L = largo * (0.55 + r() * 0.6);
    capas[k] += `M${n(x)} ${n(y)}l${n(Math.sin(a) * L)} ${n(Math.abs(Math.cos(a)) * L * (r() > 0.35 ? 1 : -0.7))}`;
  }
  return capas.map((d, i) => linea(d, tonos[i], 1.7)).join("");
}
function navidadCenefa() {
  let s = pino(480, 160, 20, 5, 10, 7);
  const luces = [C.amb300, C.rojo, C.mau300, C.blanco];
  let i = 0;
  for (let x = 14; x < 480; x += 26.4, i++) {
    const y = comba(x - 80, 160, 20, 5) + 3;
    s += circ(x, y, 6.5, luces[i % 4], ' fill-opacity="0.28"') + circ(x, y, 2.9, luces[i % 4]);
  }
  /* [tipo, x, largo del hilo, radio, base, guarda, detalle] */
  [["esfera", 28, 24, 11, C.amb300, C.rojo, C.blanco], ["gota", 80, 8, 13, C.rojo, C.blanco, C.vir600], ["cristal", 124, 26, 10, C.vir300, C.blanco, C.vir700], ["esfera", 186, 26, 13, C.mau500, C.mau100, C.mau700],
    ["cristal", 240, 6, 12, C.amb400, C.amb100, C.rojo], ["gota", 292, 24, 10, C.cob300, C.blanco, C.cob700], ["esfera", 346, 22, 14, C.rojo, C.amb100, C.vir700], ["gota", 402, 6, 13, C.vir300, C.amb50, C.rojo], ["cristal", 452, 28, 9, C.rojoClaro, C.blanco, C.rojo],
  ].forEach(([t, x, l, r, a, b, d]) => { const y = comba(x - 80, 160, 20, 5); s += linea(`M${x} ${n(y)}V${n(y + l)}`, C.amb100, 1.2) + adorno(t, x, y + l, r, a, b, d); });
  guardar("navidad-cenefa", svg(480, 96, s));

  let c = "", d = "";
  for (let x = 0; x <= 480; x += 8) d += (x ? "L" : "M") + x + " " + n(comba(x, 120, 12, 2));
  c += linea(d, C.blanco, 1.1, ' stroke-opacity="0.55"');
  for (let x = 15, k = 0; x < 480; x += 30, k++) {
    const y = comba(x, 120, 12, 2);
    c += circ(x, y + 6, 6.5, luces[k % 4], ' fill-opacity="0.25"') + forma(`M${n(x - 1.6)} ${n(y)}h3.2v3h-3.2z`, C.blanco) + forma(`M${n(x)} ${n(y + 11)}c-4 -3 -3.4 -8 0 -8.6c3.4 .6 4 5.6 0 8.6z`, luces[k % 4]);
  }
  guardar("navidad-cenefa-corta", svg(480, 30, c));
}
function navidadTrazo(sufijo, tonos, luz, linea0, astro = C.amb300) {
  const e = 1.35;
  let s = "";
  PICOS.forEach((p, i) => { s += area(...p, tonos[i % tonos.length], 0.78, e); });
  s += trazoTotal(linea0, 0.75, e);
  const col = [C.amb300, C.rojoClaro, C.blanco];
  PICOS.forEach(([c, a, b, h], i) => {
    const vueltas = h > 200 ? 4 : h > 140 ? 3 : 2;
    for (let v = 1; v <= vueltas; v++) {
      const y = 320 - h + (h * v) / (vueltas + 0.9), k = Math.pow(2 * Math.log(h / (320 - y + 14)), 1 / e);
      const xi = c - a * k + 4, xd = c + b * k - 4, f = 9 + v * 2.5;
      if (!(xd > xi)) continue;
      s += linea(`M${n(xi)} ${n(y)}Q${n((xi + xd) / 2)} ${n(y + f * 2)} ${n(xd)} ${n(y - 3)}`, luz, 1.5, ' stroke-opacity="0.65"');
      const m = Math.max(2, Math.round((xd - xi) / 26));
      for (let j = 0; j <= m; j++) {
        const t = j / m, x = (1 - t) ** 2 * xi + 2 * t * (1 - t) * ((xi + xd) / 2) + t * t * xd, yy = (1 - t) ** 2 * y + 2 * t * (1 - t) * (y + f * 2) + t * t * (y - 3);
        s += circ(x, yy + 2, 4.2, col[(j + v + i) % 3]);
      }
    }
    const total = PICOS.reduce((q, p) => q + pico(c, ...p, e), 0);
    s += estrella(c, 318 - total - 12, i === 1 ? 19 : 13, i === 1 ? 8 : 5.5, 5, astro);
  });
  guardar("navidad-trazo" + sufijo, svg(1000, 320, s));
}
/* Erlenmeyer como piso del árbol. */
function erlen(x, yb, w, h, liquido, nivel) {
  const cu = 13, yt = yb - h, cuello = h * 0.2, yn = yt + cuello, r = 12;
  const lado = (y) => cu + ((w / 2 - cu) * (y - yn)) / (yb - yn);
  const yl = yb - (yb - yn) * nivel, al = lado(yl) - 5;
  return (
    forma(`M${n(x - lado(yn))} ${n(yn)}L${n(x - w / 2 + 3)} ${n(yb - r)}Q${n(x - w / 2 - 3)} ${n(yb)} ${n(x - w / 2 + r)} ${n(yb)}H${n(x + w / 2 - r)}Q${n(x + w / 2 + 3)} ${n(yb)} ${n(x + w / 2 - 3)} ${n(yb - r)}L${n(x + lado(yn))} ${n(yn)}Z`, C.blanco, ' fill-opacity="0.1"') +
    forma(`M${n(x - al)} ${n(yl)}q${n(al / 2)} -7 ${n(al)} 0t${n(al)} 0L${n(x + w / 2 - 8)} ${n(yb - r)}Q${n(x + w / 2 - 6)} ${n(yb - 5)} ${n(x + w / 2 - r - 3)} ${n(yb - 5)}H${n(x - w / 2 + r + 3)}Q${n(x - w / 2 + 6)} ${n(yb - 5)} ${n(x - w / 2 + 8)} ${n(yb - r)}Z`, liquido) +
    linea(`M${n(x - cu)} ${n(yt)}V${n(yn)}L${n(x - w / 2 + 3)} ${n(yb - r)}Q${n(x - w / 2 - 3)} ${n(yb)} ${n(x - w / 2 + r)} ${n(yb)}H${n(x + w / 2 - r)}Q${n(x + w / 2 + 3)} ${n(yb)} ${n(x + w / 2 - 3)} ${n(yb - r)}L${n(x + cu)} ${n(yn)}V${n(yt)}`, C.vir100, 3, ' stroke-opacity="0.9"') +
    linea(`M${n(x - cu - 4)} ${n(yt)}H${n(x + cu + 4)}`, C.vir100, 5)
  );
}
function mechero(x, y, esc = 1) {
  const g = (d) => n(d * esc);
  return (
    `<g class="llama"><path d="M${n(x)} ${n(y - 104 * esc)}c${g(15)} ${g(20)} ${g(12)} ${g(38)} 0 ${g(40)}c${g(-12)} ${g(-2)} ${g(-15)} ${g(-20)} 0 ${g(-40)}z" fill="${C.amb300}"/><path d="M${n(x)} ${n(y - 86 * esc)}c${g(7)} ${g(10)} ${g(6)} ${g(20)} 0 ${g(21)}c${g(-6)} ${g(-1)} ${g(-7)} ${g(-11)} 0 ${g(-21)}z" fill="${C.amb50}"/></g>` +
    forma(`M${n(x - 7 * esc)} ${n(y - 62 * esc)}h${g(14)}v${g(50)}h${g(-14)}z`, C.vir300) + forma(`M${n(x - 11 * esc)} ${n(y - 26 * esc)}h${g(22)}v${g(9)}h${g(-22)}z`, C.amb400) +
    forma(`M${n(x - 25 * esc)} ${n(y)}q${g(3)} ${g(-13)} ${g(18)} ${g(-13)}h${g(14)}q${g(15)} 0 ${g(18)} ${g(13)}z`, C.vir300)
  );
}
function regalo(x, y, w, h, caja, cinta) {
  return forma(`M${x} ${y - h}h${w}v${h}h-${w}z`, caja) + forma(`M${x - 4} ${y - h}h${w + 8}v11h-${w + 8}z`, caja) + forma(`M${x - 4} ${y - h + 11}h${w + 8}v4h-${w + 8}z`, C.tinta, ' fill-opacity="0.16"') + forma(`M${n(x + w / 2 - 6)} ${y - h}h12v${h}h-12z`, cinta) +
    linea(`M${n(x + w / 2)} ${y - h}c-26 -4 -24 -24 -10 -20c8 2 10 14 10 20c0 -6 2 -18 10 -20c14 -4 16 16 -10 20`, cinta, 5);
}
function navidadEscena() {
  const x = 330;
  let s = "";
  const r = azar(21);
  for (let i = 0; i < 26; i++) s += circ(20 + r() * 600, 20 + r() * 330, 1.3 + r() * 1.8, C.amb300, ` class="chispa chispa--${i % 4}" fill-opacity="0.7"`);
  s += circ(x, 74, 62, C.amb300, ' fill-opacity="0.1" class="halo"') + circ(x, 74, 34, C.amb300, ' fill-opacity="0.16" class="halo"');
  s += forma("M-2000 424h4640v40H-2000z", C.vir950, ' fill-opacity="0.55"');
  s += forma(`M${x - 4} 96h8v322h-8z`, C.vir300) + forma(`M${x - 92} 412h184a6 6 0 0 1 6 6v6h-196v-6a6 6 0 0 1 6 -6z`, C.vir300);
  s += erlen(x, 396, 290, 146, C.vir600, 0.8) + erlen(x, 302, 226, 124, "#11916A", 0.76) + erlen(x, 220, 164, 104, "#2BAA82", 0.72) + erlen(x, 150, 104, 74, C.vir300, 0.66);
  /* guirnalda de luces, piso por piso */
  const col = [C.amb300, C.rojo, C.mau300, C.blanco];
  [[386, 124, 352, 24], [292, 94, 266, 20], [210, 66, 190, 16], [143, 38, 130, 10]].forEach(([, m, y, f], k) => {
    for (let g = 1; g <= 3; g++) s += linea(`M${n(x - m * (0.62 - g * 0.11) - 4)} ${n(y + 14 - g * f * 1.15 + f)}h${g === 2 ? 13 : 8}`, C.vir50, 2, ' stroke-opacity="0.7"');
    s += linea(`M${x - m} ${y - 8}Q${x} ${y + f * 1.7} ${x + m - 6} ${y - 14}`, C.vir950, 2, ' stroke-opacity="0.75"');
    const q = Math.round(m / 15);
    for (let j = 0; j <= q; j++) {
      const t = j / q, px = (1 - t) ** 2 * (x - m) + 2 * t * (1 - t) * x + t * t * (x + m - 6), py = (1 - t) ** 2 * (y - 8) + 2 * t * (1 - t) * (y + f * 1.7) + t * t * (y - 14);
      s += `<g class="luz luz--${(j + k) % 4}">` + circ(px, py + 3, 8.5, col[(j + k) % 4], ' fill-opacity="0.3"') + circ(px, py + 3, 4.3, col[(j + k) % 4]) + "</g>";
    }
  });
  /* burbujas */
  [[292, 384], [352, 380], [386, 386], [312, 290], [364, 288], [338, 208]].forEach(([bx, by], i) => { s += circ(bx, by, 2.6 + (i % 3), C.vir50, ` class="burbuja burbuja--${i % 3}" fill-opacity="0.6"`); });
  s += estrella(x, 58, 27, 11, 5, C.amb300) + estrella(x, 58, 13, 5.5, 5, C.amb50);
  /* bolitas colgadas del borde superior */
  [["esfera", 66, 104, 34, C.rojo, C.amb100, C.vir700], ["cristal", 128, 26, 24, C.amb400, C.amb100, C.rojo], ["gota", 178, 128, 22, C.mau300, C.mau50, C.mau700],
    ["gota", 486, 58, 30, C.vir300, C.amb50, C.rojo], ["esfera", 556, 128, 27, C.mau500, C.mau100, C.mau900], ["cristal", 608, 34, 22, C.rojoClaro, C.blanco, C.rojo],
  ].forEach(([t, bx, l, br, a, b, d], i) => { s += `<g class="pendulo pendulo--${i % 3}">` + linea(`M${bx} 0V${l}`, C.amb300, 1.6, ' stroke-dasharray="1 5"') + adorno(t, bx, l, br, a, b, d) + "</g>"; });
  s += regalo(72, 424, 74, 58, C.mau700, C.amb300) + regalo(128, 424, 52, 36, C.amb400, C.rojo);
  s += mechero(536, 424, 1.02) + mechero(588, 424, 0.78);
  guardar("navidad-escena", svg(640, 440, s, ' class="escena"'));
}

/* ── AÑO NUEVO ──────────────────────────────────────────────── */
/* Tres coronas de estelas que nacen en el centro; con `caida` las puntas
   se vencen hacia abajo, como en los fuegos de «sauce». */
function fuego(x, y, R, color, claro, rayos, sim, k, letra = 26, caida = 0) {
  const capas = [["", 1, color, R > 60 ? 3.4 : 2.8], ["", 0.8, claro, R > 60 ? 2 : 1.7], ["", 0.6, color, R > 60 ? 2.4 : 2]], r = azar(Math.round(x * 7 + y));
  let p = "";
  for (let i = 0; i < rayos * 3; i++) {
    const c = i % 3, t = (i / (rayos * 3)) * 2 * Math.PI - Math.PI / 2, largo = capas[c][1] * (0.93 + r() * 0.12), r0 = R * (sim ? 0.34 + c * 0.04 : 0.14 + c * 0.05);
    const cx = Math.cos(t), sy = Math.sin(t), fx = x + R * largo * cx, fy = y + R * largo * sy + caida * R * (0.18 + 0.3 * Math.abs(cx));
    capas[c][0] += `M${n(x + r0 * cx)} ${n(y + r0 * sy)}Q${n(x + R * largo * 0.72 * cx)} ${n(y + R * largo * 0.72 * sy)} ${n(fx)} ${n(fy)}`;
    if (c < 2) p += circ(fx, fy, (c ? 1.7 : 2.9) * (R > 60 ? 1 : 0.8), c ? C.blanco : claro);
    else if (i % 2) p += circ(x + R * 1.16 * cx, y + R * 1.16 * sy + caida * R * 0.3, 1.3, claro, ' fill-opacity="0.75"');
  }
  return `<g class="fuego fuego--${k}">` + circ(x, y, R * 1.05, color, ' fill-opacity="0.1"') + circ(x, y, R * 0.6, claro, ' fill-opacity="0.09"') + capas.map(([d, , c, w]) => linea(d, c, w)).join("") + p +
    (sim ? `<text x="${n(x)}" y="${n(y + letra * 0.34)}" text-anchor="middle" font-size="${letra}" fill="${C.blanco}" class="simbolo">${sim}</text>` : "") + "</g>";
}
function copa(x, y, giro, k) {
  /* Copa flauta con escala graduada, como una probeta. */
  let s = `<g transform="rotate(${giro} ${x} ${y})">`;
  s += forma(`M${x - 25} ${y - 176}q-6 92 25 112q31 -20 25 -112z`, C.blanco, ' fill-opacity="0.13"');
  s += forma(`M${x - 25.6} ${y - 146}q0 66 25.6 80q25.6 -14 25.6 -80q-13 6 -25.6 0t-25.6 0z`, C.amb300);
  for (let i = 0; i < 4; i++) s += linea(`M${x + 23 - i * 1.6} ${y - 138 + i * 14}h${i % 2 ? -6 : -10}`, C.amb900, 1.6, ' stroke-opacity="0.55"');
  [[-9, -84, 2.4], [5, -96, 3], [-3, -112, 2.2], [9, -120, 2.6], [-11, -126, 2]].forEach(([a, b, r], i) => { s += circ(x + a, y + b, r, C.amb50, ` class="burbuja burbuja--${(i + k) % 3}"`); });
  s += linea(`M${x - 25} ${y - 176}q-6 92 25 112q31 -20 25 -112`, C.cob100, 3) + linea(`M${x} ${y - 64}V${y - 6}`, C.cob100, 4) + forma(`M${x - 30} ${y}q2 -9 30 -9q28 0 30 9z`, C.cob100);
  s += linea(`M${x - 17} ${y - 164}q-2 34 4 56`, C.blanco, 3, ' stroke-opacity="0.6"');
  return s + "</g>";
}
/* Puente General Manuel Belgrano (Chaco – Corrientes), visto desde la costa:
   dos torres en A achatada, dos tirantes paralelos por lado, viaducto de acceso
   y el Paraná con el reflejo de los fuegos. Dibujo propio, simplificado. */
function puente(agua, x1, x2, esc, color, reflejos, semilla) {
  const r = azar(semilla), tab = agua - 36 * esc, cima = agua - 92 * esc, medio = (tab + cima) / 2 + 3 * esc;
  let s = "", v = "";
  for (let x = x1 - 132 * esc; x > x1 - 900; x -= 30 * esc) v += `M${n(x)} ${n(tab)}V${n(agua)}`;
  for (let x = x2 + 132 * esc; x < x2 + 900; x += 30 * esc) v += `M${n(x)} ${n(tab)}V${n(agua)}`;
  s += linea(v, color, n(2.6 * esc));
  [x1, x2].forEach((x) => {
    let t = "";
    [[cima, 112], [medio, 58]].forEach(([y, a]) => { t += `M${n(x - 4 * esc)} ${n(y)}L${n(x - a * esc)} ${n(tab)}M${n(x + 4 * esc)} ${n(y)}L${n(x + a * esc)} ${n(tab)}`; });
    s += linea(t, color, n(1.5 * esc));
    s += linea(`M${n(x - 13 * esc)} ${n(tab)}L${n(x - 5 * esc)} ${n(cima)}H${n(x + 5 * esc)}L${n(x + 13 * esc)} ${n(tab)}M${n(x - 9.6 * esc)} ${n(medio)}H${n(x + 9.6 * esc)}`, color, n(4 * esc));
    s += linea(`M${n(x - 24 * esc)} ${n(tab)}L${n(x - 8 * esc)} ${n(agua - 6 * esc)}M${n(x + 24 * esc)} ${n(tab)}L${n(x + 8 * esc)} ${n(agua - 6 * esc)}`, color, n(4 * esc)) + forma(`M${n(x - 19 * esc)} ${n(agua - 7 * esc)}h${n(38 * esc)}v${n(7 * esc)}h${n(-38 * esc)}z`, color);
  });
  s += linea(`M-2000 ${n(tab)}H${n(x1 - 60)}Q${n((x1 + x2) / 2)} ${n(tab - 5 * esc)} ${n(x2 + 60)} ${n(tab)}H2640`, color, n(4.6 * esc));
  s += forma(`M-2000 ${n(agua)}H2640V464H-2000Z`, C.cob950, ' fill-opacity="0.55"') + linea(`M-2000 ${n(agua)}H2640`, color, 1.2, ' stroke-opacity="0.6"');
  reflejos.forEach(([x, c, w], i) => {
    for (let k = 0; k < 5; k++) { const a = w * (1 - k * 0.13) * (0.55 + r() * 0.5); s += linea(`M${n(x - a / 2 + (r() - 0.5) * 12)} ${n(agua + 5 + k * 5.2)}h${n(a)}`, c, 2.2, ` stroke-opacity="${n(0.75 - k * 0.09)}" class="chispa chispa--${(i + k) % 4}"`); }
  });
  return s;
}
function anioNuevoEscena() {
  let s = "";
  const r = azar(5);
  for (let i = 0; i < 34; i++) s += circ(10 + r() * 620, 10 + r() * 380, 0.9 + r() * 1.2, C.cob100, ` class="chispa chispa--${i % 4}" fill-opacity="0.6"`);
  /* estelas */
  s += linea("M144 356Q138 290 132 214", C.rojoClaro, 2, ' stroke-opacity="0.45" stroke-dasharray="2 8"') + linea("M508 356Q514 300 516 232", C.vir300, 2, ' stroke-opacity="0.45" stroke-dasharray="2 8"') + linea("M322 230Q320 200 318 176", C.amb300, 2, ' stroke-opacity="0.45" stroke-dasharray="2 8"');
  s += fuego(126, 122, 98, C.rojo, C.rojoClaro, 14, "Sr", 0, 27);
  s += fuego(318, 96, 84, C.amb400, C.amb100, 13, "Na", 1, 25, 0.35);
  s += fuego(520, 134, 100, C.vir300, C.vir100, 14, "Ba", 2, 27);
  s += fuego(58, 288, 50, C.cob300, C.cob100, 10, "Cu", 3, 16);
  s += fuego(590, 292, 48, C.mau300, C.mau100, 10, "K", 1, 16);
  s += puente(398, 176, 470, 1.06, C.cob300, [[70, C.cob300, 40], [140, C.rojoClaro, 74], [323, C.amb300, 60], [516, C.vir300, 78], [590, C.mau300, 38]], 21);
  s += copa(268, 424, 9, 0) + copa(378, 424, -9, 1);
  /* choque */
  s += estrella(323, 226, 15, 4.5, 4, C.amb50, ' class="halo"');
  const col = [C.amb300, C.mau300, C.vir300, C.rojoClaro, C.cob300];
  for (let i = 0; i < 26; i++) {
    const x = 170 + r() * 310, y = 250 + r() * 130, g = Math.round(r() * 90);
    if (Math.abs(x - 268) < 40 || Math.abs(x - 378) < 40) continue;
    s += i % 2 ? `<rect x="${n(x)}" y="${n(y)}" width="9" height="4.5" rx="1" fill="${col[i % 5]}" transform="rotate(${g} ${n(x)} ${n(y)})"/>` : circ(x, y, 2.6, col[i % 5]);
  }
  guardar("anio-nuevo-escena", svg(640, 440, s, ' class="escena"'));
}
function anioNuevoCenefa() {
  const col = [C.amb300, C.mau300, C.vir300, C.rojoClaro, C.cob300], r = azar(11);
  let s = "";
  for (let i = 0; i < 20; i++) {
    const x = 12 + i * 24, largo = 16 + ((i * 37) % 60);
    s += linea(`M${x} 0V${largo}`, C.blanco, 1, ' stroke-opacity="0.45"');
    for (let y = 12 + (i % 3) * 5; y < largo - 7; y += 17) s += circ(x, y, 2.6, col[(i + Math.round(y)) % 5]);
    s += i % 3 === 0 ? estrella(x, largo + 6, 8, 3.4, 5, C.amb300) : i % 3 === 1 ? circ(x, largo + 4, 5, col[i % 5]) : forma(`M${x} ${largo - 3}l5.5 8l-5.5 8l-5.5 -8z`, col[i % 5]);
  }
  guardar("anio-nuevo-cenefa", svg(480, 96, s));
  let c = "";
  for (let i = 0; i < 46; i++) {
    const x = 6 + i * 10.3, y = 3 + r() * (8 + 17 * r()), g = Math.round(r() * 180);
    c += i % 7 === 3 ? estrella(x, y + 2, 5.5, 2.4, 5, C.amb300) : i % 2 ? circ(x, y, 2.2, col[i % 5]) : `<rect x="${n(x - 4)}" y="${n(y - 1.7)}" width="8" height="3.6" rx="1" fill="${col[i % 5]}" transform="rotate(${g} ${n(x)} ${n(y)})"/>`;
  }
  guardar("anio-nuevo-cenefa-corta", svg(480, 30, c));
}
function anioNuevoTrazo(sufijo, col, claro) {
  let s = "";
  PICOS.forEach(([c, a, b, h], i) => { s += area(c, a * 0.3, b * 0.34, h * 0.82, col[i], 0.6); });
  PICOS.forEach(([c, , , h], i) => { s += fuego(c, 320 - h * 0.82 - 4, [40, 56, 48, 36][i], col[i], claro[i], [14, 18, 16, 14][i], "", i).replace(/<g[^>]*>|<\/g>/g, ""); });
  s += linea("M0 318.5H1000", claro[0], 3, ' stroke-opacity="0.75"');
  guardar("anio-nuevo-trazo" + sufijo, svg(1000, 320, s));
}

navidadCenefa();
navidadTrazo("", [C.vir300, "#3FB48D", C.vir300, "#3FB48D"], C.blanco, C.blanco);
navidadTrazo("-tinta", [C.vir700, C.vir600, C.vir700, C.vir600], C.blanco, C.vir900, C.rojo);
navidadEscena();
anioNuevoCenefa();
anioNuevoTrazo("", [C.rojoClaro, C.amb300, C.vir300, C.cob300], [C.blanco, C.amb50, C.vir50, C.cob50]);
anioNuevoTrazo("-tinta", ["#A3202B", C.mau700, C.vir700, C.cob700], [C.rojo, C.mau500, C.vir600, C.cob500]);
anioNuevoEscena();
console.log("fechas-arte — listo");
