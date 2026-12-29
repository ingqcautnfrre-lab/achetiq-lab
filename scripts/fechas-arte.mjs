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
function regalo(x, y, w, h, caja, cinta) {
  return forma(`M${x} ${y - h}h${w}v${h}h-${w}z`, caja) + forma(`M${x - 4} ${y - h}h${w + 8}v11h-${w + 8}z`, caja) + forma(`M${x - 4} ${y - h + 11}h${w + 8}v4h-${w + 8}z`, C.tinta, ' fill-opacity="0.16"') + forma(`M${n(x + w / 2 - 6)} ${y - h}h12v${h}h-12z`, cinta) +
    linea(`M${n(x + w / 2)} ${y - h}c-26 -4 -24 -24 -10 -20c8 2 10 14 10 20c0 -6 2 -18 10 -20c14 -4 16 16 -10 20`, cinta, 5);
}
/* ── Navidad en el litoral ──────────────────────────────────
   Nochebuena de verano a la orilla del Paraná: el arbolito de
   Erlenmeyers ilumina la costa, con pindós, un chivato en flor,
   matraces como faroles y luciérnagas. Dibujo propio. */
const LUZ = `<defs>
<radialGradient id="nv-luz"><stop offset="0" stop-color="#FFE3A3" stop-opacity=".85"/><stop offset=".28" stop-color="#F6C25B" stop-opacity=".42"/><stop offset=".62" stop-color="#F2AC2E" stop-opacity=".13"/><stop offset="1" stop-color="#F2AC2E" stop-opacity="0"/></radialGradient>
<radialGradient id="nv-foco"><stop offset="0" stop-color="#FFF6DE"/><stop offset=".22" stop-color="#FFE3A3" stop-opacity=".75"/><stop offset="1" stop-color="#F6C25B" stop-opacity="0"/></radialGradient>
<linearGradient id="nv-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03201A"/><stop offset=".62" stop-color="#07463A"/><stop offset="1" stop-color="#1B6B55"/></linearGradient>
<linearGradient id="nv-v" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0A6B4E"/><stop offset=".45" stop-color="#2FB88C"/><stop offset="1" stop-color="#0B6E50"/></linearGradient>
</defs>`;
const glow = (x, y, r, id = "nv-luz", o = "") => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="url(#${id})"${o}/>`;
const bez = (t, a, b, c) => (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c;
/* Guirnalda de focos entre dos puntos. */
function luces(x0, y0, x1, y1, caida, paso, r, col, k0 = 0, cable = "#02150F") {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + caida * 2, q = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / paso));
  let s = linea(`M${n(x0)} ${n(y0)}Q${n(mx)} ${n(my)} ${n(x1)} ${n(y1)}`, cable, n(Math.max(1.2, r * 0.42)));
  for (let j = 0; j <= q; j++) { const t = j / q, c = col[(j + k0) % col.length], px = bez(t, x0, mx, x1), py = bez(t, y0, my, y1) + r; s += `<g class="luz luz--${(j + k0) % 4}">` + circ(px, py, r * 2.5, c, ' fill-opacity=".22"') + circ(px, py, r, c) + "</g>"; }
  return s;
}
function fronda(x, y, a, L, r) {
  /* Hoja plumosa del chivato: raquis con folíolos. */
  let d = `M${n(x)} ${n(y)}`, px = x, py = y, ang = a; const N = 7, paso = L / N, pts = [];
  for (let i = 0; i < N; i++) { ang += .07; px += paso * Math.cos(ang); py += paso * Math.sin(ang); d += `L${n(px)} ${n(py)}`; pts.push([px, py, ang]); }
  pts.forEach(([u, v, b], i) => { const l = L * .27 * Math.sin(Math.PI * (i + 1.4) / (N + 1)); [1, -1].forEach((q) => { d += `M${n(u)} ${n(v)}l${n(l * Math.cos(b + q * 1.05))} ${n(l * Math.sin(b + q * 1.05))}`; }); });
  return d;
}
const punto = (x, y) => `M${n(x)} ${n(y)}h.1`;
function chivato() {
  /* Copa de chivato en flor: en diciembre tiñe de rojo las veredas del litoral. */
  const r = azar(47), borde = (x) => 62 + 12 * Math.sin(x / 34) + 9 * Math.sin(x / 13), alto = (x) => Math.max(-200, 34 - (x - 500) * .72);
  let s = linea("M1500 -120Q1100 -40 900 -10T640 22Q570 30 524 46M860 -6Q790 30 740 62M700 12Q660 40 640 64M1060 -40Q1000 10 960 50", "#02150F", 9);
  let h1 = "", h2 = "";
  for (let x = 512; x < 1290; x += x < 730 ? 27 : 40) { const y = borde(x) - 20; h1 += fronda(x, y, 2.5 - r() * .5, 50 + r() * 14); h2 += fronda(x + 10, y - 8, 1.15 + r() * .5, 46 + r() * 16); }
  s += linea(h1, "#0A5A42", 4.6) + linea(h2, "#13835F", 3.6);
  const tonos = ["#7E1826", "#B92835", "#E2413F", "#FF7D55"], g = tonos.map(() => ["", ""]);
  for (let x = 500; x < 1300; x += x < 730 ? 6.4 : 8.6) {
    const a = alto(x), b = borde(x) - 10, m = Math.min(7, Math.ceil((b - a) / 17) + 1);
    for (let i = 0; i < m; i++) { const t = (i + r() * .9) / m, y = a + (b - a) * t, k = Math.max(0, Math.min(3, Math.floor(.7 + t * 1.9 + (x < 760 ? .55 : 0) + (r() - .5) * 1.7))); g[k][r() > .5 ? 1 : 0] += punto(x + (r() - .5) * 12, y + (r() - .5) * 9); }
  }
  g.forEach(([a, b], k) => { s += linea(a, tonos[k], 12) + linea(b, tonos[k], 16); });
  /* flores enteras en el borde, las que toca la luz del árbol */
  let pet = "", cen = "";
  [[522, 44], [548, 60], [574, 36], [602, 62], [630, 40], [660, 58], [690, 34], [716, 62], [756, 52], [790, 30], [650, 14], [606, 14], [830, 58], [880, 40]].forEach(([x, y], i) => { for (let q = 0; q < 5; q++) { const a = q * 1.2566 + i; pet += punto(x + 6.4 * Math.cos(a), y + 6 * Math.sin(a)); } cen += punto(x, y); });
  return s + linea(pet, "#C62F3A", 10.6) + linea(pet, "#FF8A5E", 8.4) + linea(cen, "#FFE3A3", 5);
}
function palmera(x, y, h, sem, esc, incl) {
  /* Pindó, la palmera del litoral: hojas en arco con folíolos colgantes. */
  const r = azar(sem), cx = x + incl, cy = y - h, f = "#02150F"; let ab = "", luz = "";
  let s = forma(`M${n(x - 6 * esc)} ${y}Q${n(x + incl * .1 - 4 * esc)} ${n(y - h * .6)} ${n(cx - 3.6 * esc)} ${n(cy)}h${n(7.2 * esc)}Q${n(x + incl * .1 + 4 * esc)} ${n(y - h * .6)} ${n(x + 7 * esc)} ${y}z`, f);
  [[-1.0, 74, 50], [-.98, 92, 16], [-.8, 88, -14], [-.5, 70, -40], [-.12, 52, -58], [.3, 60, -50], [.68, 82, -28], [.95, 94, 6], [1.0, 78, 44], [-.6, 46, 58], [.62, 48, 60]].forEach(([lado, lx, fy], i) => {
    const X = cx + lado * lx * esc * (.94 + r() * .12), Y = cy + fy * esc, mx = cx + (X - cx) * .5, my = Math.min(cy, Y) - (34 - i % 3 * 5) * esc, N = 11; let arriba = "", dientes = "";
    for (let q = 0; q <= N; q++) { const t = q / N; arriba += (q ? "L" : "M") + n(bez(t, cx, mx, X)) + " " + n(bez(t, cy, my, Y)); }
    for (let q = N; q > 0; q--) { const t = q / N, px = bez(t, cx, mx, X), py = bez(t, cy, my, Y), l = 27 * esc * Math.sin(Math.PI * Math.min(1, .16 + t * .8)); dientes += `L${n(px + (X - cx) * .07)} ${n(py + l)}L${n(bez(t - .5 / N, cx, mx, X))} ${n(bez(t - .5 / N, cy, my, Y) + l * .22)}`; }
    ab += arriba + dientes + "Z"; if (lado > 0) luz += arriba.replace(/^M[^L]*L[^L]*L/, "M");
  });
  return s + forma(ab, f, ` stroke="${f}" stroke-width="${n(1.8 * esc)}" stroke-linejoin="round"`) + linea(luz, "#E0A544", n(1.5 * esc), ' stroke-opacity=".6"') + linea(`M${n(x + 5.4 * esc)} ${y - 6}Q${n(x + incl * .1 + 3 * esc)} ${n(y - h * .6)} ${n(cx + 2.6 * esc)} ${n(cy + 24 * esc)}`, "#E0A544", n(1.6 * esc), ' stroke-opacity=".5"');
}
function arbol(x, yb, e) {
  let s = "";
  const pisos = [[0, 150, 128], [82, 120, 110], [153, 89, 94], [214, 58, 78]];
  const col = ["#FFD777", "#F0616B", "#FFF4D6", "#E3A5EE"];
  pisos.forEach(([up, m, h], k) => {
    const b = yb - up * e, w = m * e, H = h * e, c = w * .2;
    const d = `M${n(x - c)} ${n(b - H)}H${n(x + c)}V${n(b - H * .8)}L${n(x + w - 4 * e)} ${n(b - 13 * e)}Q${n(x + w + 3 * e)} ${n(b)} ${n(x + w - 12 * e)} ${n(b)}H${n(x - w + 12 * e)}Q${n(x - w - 3 * e)} ${n(b)} ${n(x - w + 4 * e)} ${n(b - 13 * e)}L${n(x - c)} ${n(b - H * .8)}Z`;
    s += forma(d, "url(#nv-v)") + forma(`M${n(x - w * .92)} ${n(b)}Q${n(x)} ${n(b - H * .3)} ${n(x + w * .92)} ${n(b)}Z`, "#04382B", ' fill-opacity=".5"');
    s += forma(`M${n(x + c)} ${n(b - H * .8)}L${n(x + w - 4 * e)} ${n(b - 13 * e)}Q${n(x + w + 3 * e)} ${n(b)} ${n(x + w - 12 * e)} ${n(b)}H${n(x + w * .42)}Z`, "#04382B", ' fill-opacity=".32"');
    s += linea(d, "#CFF5E4", n(2.6 * e), ' stroke-opacity=".85"') + linea(`M${n(x - c - 5 * e)} ${n(b - H)}H${n(x + c + 5 * e)}`, "#CFF5E4", n(4.4 * e));
    for (let g = 1; g < 4; g++) { const yy = b - 13 * e - g * H * .15, bx = x - c - (w - c) * (1 - (g * H * .15) / (H * .72)); s += linea(`M${n(bx + 9 * e)} ${n(yy)}h${n((g === 2 ? 15 : 9) * e)}`, "#E9FFF6", n(2 * e), ' stroke-opacity=".75"'); }
  });
  pisos.forEach(([up, m, h], k) => { const b = yb - up * e, w = m * e, H = h * e; s += luces(x - w * .8, b - H * .28, x + w * .62, b - H * .52, 15 * e, 17 * e, 3.7 * e, col, k); });
  return s;
}
const estrellaLuz = (x, y, R) => glow(x, y, R * 5.2, "nv-luz", ' class="halo"') + glow(x, y, R * 2.4, "nv-foco") + linea(`M${x} ${n(y - R * 2.3)}V${n(y + R * 2)}M${n(x - R * 2.1)} ${y}H${n(x + R * 2.1)}`, "#FFF3D6", 1.6, ' stroke-opacity=".65"') + estrella(x, y, R, R * .43, 5, "#FFD777") + estrella(x, y, R * .52, R * .22, 5, "#FFFDF5");
function luciernagas(pts) { return pts.map(([x, y, q], i) => `<g class="chispa chispa--${i % 4}">` + glow(x, y, 13 * (q || 1), "nv-foco", ' opacity=".8"') + circ(x, y, 2.1 * (q || 1), "#F4FFB8") + "</g>").join(""); }
/* Matraz encendido, colgado de la rama. */
function farol(x, y0, l, r, c, k) { const cy = y0 + l + r * 1.64; return `<g class="pendulo pendulo--${k % 3}">` + linea(`M${x} ${y0}V${n(y0 + l)}`, "#CFF5E4", 1.3, ' stroke-opacity=".6"') + glow(x, cy, r * 3.6) + matraz(x, y0 + l, r, c, .66) + glow(x, cy + r * .2, r * 1.1, "nv-foco", ' opacity=".7"') + "</g>"; }
function navidadEscena() {
  const x = 330; let s = ""; const r = azar(12);
  for (let i = 0; i < 46; i++) s += circ(-190 + r() * 1300, -90 + r() * 350, .7 + r() * 1.2, "#DDF5EA", ` fill-opacity="${n(.25 + r() * .45)}"`);
  /* horizonte: la otra orilla, con sus luces, y el Paraná */
  s += glow(x, 330, 620, "nv-luz", ' opacity=".35"');
  s += forma("M-2000 322Q-700 306 -500 318T-60 314T330 318T760 308T1300 318H2640V350H-2000Z", "#03291F");
  s += `<path d="M-2000 340H2640V420H-2000Z" fill="#0A4538"/>`;
  let ciu = "", ref = ""; for (let i = 0; i < 74; i++) { const px = -1250 + i * 38 + r() * 26, py = 327 + r() * 7; ciu += `M${n(px)} ${n(py)}h.1`; ref += `M${n(px)} ${n(346 + r() * 3)}v${n(4 + r() * 9)}`; }
  s += linea(ref, "#F6C25B", 1.8, ' stroke-opacity=".3"') + linea(ciu, "#FFE3A3", 3.4, ' stroke-opacity=".9"');
  let ag = "", ag2 = ""; for (let i = 0; i < 18; i++) { const py = 346 + i * 3.1, w = 150 + i * 5 + r() * 90, c = x + (r() - .5) * 90; (i % 2 ? ag += `M${n(c - w)} ${n(py)}H${n(c + w)}` : ag2 += `M${n(c - w * .6)} ${n(py)}H${n(c + w * .6)}`); }
  s += linea(ag, "#F2AC2E", 1.8, ' stroke-opacity=".38"') + linea(ag2, "#FFE3A3", 1.8, ' stroke-opacity=".55"');
  s += glow(x, 208, 300) + glow(x, 230, 190, "nv-luz", ' class="halo"');
  /* guirnalda de focos entre la palmera y el chivato, detrás del árbol */
  s += palmera(92, 412, 158, 4, .92, 10) + palmera(8, 412, 262, 3, 1.18, -10);
  s += luces(6, 176, 330, 158, 26, 27, 4.4, ["#FFD777"], 0) + luces(330, 158, 640, 74, 34, 27, 4.4, ["#FFD777"], 1);
  /* la barranca: primer plano, iluminado al pie del árbol */
  s += forma("M-2000 412C-900 404 -300 410 -60 403S180 396 330 396S640 398 900 404S2000 412 2640 410V460H-2000Z", "#02150F");
  s += `<ellipse cx="${x}" cy="406" rx="270" ry="17" fill="url(#nv-luz)"/><ellipse cx="${x}" cy="404" rx="190" ry="9" fill="#F6C25B" fill-opacity=".28"/>`;
  s += arbol(x, 402, 1.1);
  [[232, 368, 10, "#F0616B"], [292, 385, 9, "#FFC74F"], [366, 378, 11, "#E3A5EE"], [424, 352, 9, "#F0616B"], [258, 284, 9, "#FFC74F"], [330, 298, 10, "#F0616B"], [396, 268, 9, "#FFC74F"], [282, 214, 8, "#E3A5EE"], [350, 216, 9, "#FFC74F"], [318, 148, 7, "#F0616B"]].forEach(([bx, by, br, c]) => { s += glow(bx, by, br * 2.6, "nv-foco", ' opacity=".55"') + matraz(bx, by - br * 1.64, br, c, .7); });
  s += estrellaLuz(x, 68, 27);
  s += regalo(148, 412, 74, 56, C.rojo, C.amb300) + regalo(112, 416, 46, 34, C.mau500, C.amb100) + regalo(470, 413, 58, 44, C.amb400, C.rojo) + regalo(520, 417, 38, 27, "#2BAA82", C.amb50);
  s += farol(556, 58, 70, 26, "#FFC74F", 0) + farol(622, 60, 30, 20, "#F0616B", 1) + farol(686, 56, 120, 27, "#E3A5EE", 2);
  s += chivato();
  s += luciernagas([[-150, 330, .9], [-40, 372, 1.2], [70, 330], [566, 330, 1.1], [620, 372], [-300, 366], [-470, 384, .8], [214, 372, .8], [448, 214, .8]]);
  guardar("navidad-escena", svg(640, 440, LUZ + s, ' class="escena"'));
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
