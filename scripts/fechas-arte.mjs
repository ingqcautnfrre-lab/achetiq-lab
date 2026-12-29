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

/* ── PASCUAS ────────────────────────────────────────────────── */
/* Contorno del huevo en unidades de radio: de y = −1,42 a y = 1. */
const contornoHuevo = (x, y, r) => `M${n(x)} ${n(y - r * 1.42)}C${n(x + r * 0.6)} ${n(y - r * 1.42)} ${n(x + r)} ${n(y - r * 0.5)} ${n(x + r)} ${n(y + r * 0.05)}C${n(x + r)} ${n(y + r * 0.62)} ${n(x + r * 0.56)} ${n(y + r)} ${n(x)} ${n(y + r)}C${n(x - r * 0.56)} ${n(y + r)} ${n(x - r)} ${n(y + r * 0.62)} ${n(x - r)} ${n(y + r * 0.05)}C${n(x - r)} ${n(y - r * 0.5)} ${n(x - r * 0.6)} ${n(y - r * 1.42)} ${n(x)} ${n(y - r * 1.42)}Z`;
/* Semiancho a cada altura, muestreado de la misma curva. */
const PERFIL = (() => {
  const c = (t, a, b, d, e) => (1 - t) ** 3 * a + 3 * t * (1 - t) ** 2 * b + 3 * t * t * (1 - t) * d + t ** 3 * e, q = [];
  for (let i = 0; i <= 40; i++) q.push([c(i / 40, -1.42, -1.42, -0.5, 0.05), c(i / 40, 0, 0.6, 1, 1)]);
  for (let i = 1; i <= 40; i++) q.push([c(i / 40, 0.05, 0.62, 1, 1), c(i / 40, 1, 1, 0.56, 0)]);
  return q;
})();
function semiancho(v) {
  for (let i = 1; i < PERFIL.length; i++) if (PERFIL[i][0] >= v) { const [a, p] = PERFIL[i - 1], [b, q] = PERFIL[i]; return p + ((v - a) / (b - a || 1)) * (q - p); }
  return 0;
}
/* Huevo pintado. Cada guarda se dibuja sobre la superficie curva:
   [tipo, altura inicial, altura final, color de fondo, color del motivo, repeticiones]. */
function huevo(x, y, r, base, guardas, id, giro = 0, luz = "#FFE9C2") {
  const P = (a, v) => { const w = semiancho(v); return [x + r * w * Math.sin(a), y + r * (v + 0.17 * w * Math.cos(a) - 0.06)]; };
  const paso = r > 60 ? 26 : 14;
  const curva = (f, k = paso) => { let d = ""; for (let i = 0; i <= k; i++) { const a = -1.57 + (3.14 * i) / k, [px, py] = P(a, f(a)); d += (i ? "L" : "M") + n(px) + " " + n(py); } return d; };
  const franja = (a, b, c) => { let d = curva(() => a), e = []; for (let i = 0; i <= paso; i++) { const [px, py] = P(1.57 - (3.14 * i) / paso, b); e.push(n(px) + " " + n(py)); } return forma(d + "L" + e.join("L") + "Z", c); };
  const g = Math.max(1, r * 0.028);
  let s = forma(contornoHuevo(x, y, r), base);
  for (const [t, a, b, f, m, q = 6] of guardas) {
    const v = (a + b) / 2, h = (b - a) / 2;
    if (f) s += franja(a, b, f);
    if (t === "onda") s += linea(curva((u) => v + h * 0.5 * Math.sin(u * q), paso * 2), m, n(g * 1.5));
    if (t === "ondas") s += [-0.45, 0, 0.45].map((k) => linea(curva((u) => v + h * k + h * 0.22 * Math.sin(u * q), paso * 2), m, n(g))).join("");
    if (t === "zig") { let d = ""; for (let i = 0; i <= q * 2; i++) { const [px, py] = P(-1.57 + (3.14 * i) / (q * 2), v + (i % 2 ? -h : h) * 0.6); d += (i ? "L" : "M") + n(px) + " " + n(py); } s += linea(d, m, n(g * 1.3)); }
    if (t === "puntos") for (let i = 0; i < q; i++) { const u = -1.4 + (2.8 * (i + 0.5)) / q, [px, py] = P(u, v); s += `<ellipse cx="${n(px)}" cy="${n(py)}" rx="${n(r * h * 0.5 * Math.max(0.25, Math.cos(u)))}" ry="${n(r * h * 0.5)}" fill="${m}"/>`; }
    if (t === "rombos") { let d = ""; for (let i = 0; i < q; i++) { const u = -1.4 + (2.8 * (i + 0.5)) / q, e = 1.05 / q, c = [[u, v - h * 0.72], [u + e, v], [u, v + h * 0.72], [u - e, v]].map(([p, w]) => P(p, w).map(n).join(" ")); d += "M" + c.join("L") + "Z"; } s += forma(d, m); }
    if (t === "anillos") { let d = "", e = ""; const R = h * 0.74; for (let i = 0; i < q; i++) { const u = -1.38 + (2.76 * (i + 0.5)) / q; for (const [k, w] of [[1, 0], [0.55, 1]]) { let c = ""; for (let j = 0; j < 6; j++) { const z = Math.PI / 6 + (j * Math.PI) / 3, pt = P(u + R * k * Math.cos(z), v + R * k * Math.sin(z)); c += (j ? "L" : "M") + pt.map(n).join(" "); } if (w) e += c + "Z"; else d += c + "Z"; } } s += linea(d, m, n(g * 1.35)) + linea(e, m, n(g * 0.7), ` stroke-dasharray="${n(g * 3)} ${n(g * 2.4)}"`); }
    if (t === "picos") { let d = ""; const k = paso * 3; for (let i = 0; i <= k; i++) { const u = -1.57 + (3.14 * i) / k, z = [[-1.05, 0.55], [-0.52, 1], [0.12, 0.72], [0.6, 0.95], [1.1, 0.5]].reduce((w, [c, l]) => w + l * Math.exp(-0.5 * ((u - c) / (u < c ? 0.075 : 0.12)) ** 2), 0), [px, py] = P(u, b - 0.03 - (b - a) * 0.82 * z); d += (i ? "L" : "M") + n(px) + " " + n(py); } const [x1, y1] = P(1.57, b - 0.03); s += forma(d + `L${n(x1)} ${n(y1)}` + "Z", m, ' fill-opacity=".45"') + linea(d, m, n(g)); }
    if (f) s += linea(curva(() => a) + curva(() => b), m, n(g * 0.55), ' stroke-opacity=".55"');
  }
  return `<g${giro ? ` transform="rotate(${giro} ${n(x)} ${n(y + r)})"` : ""}><clipPath id="${id}"><path d="${contornoHuevo(x, y, r)}"/></clipPath><g clip-path="url(#${id})">${s}` +
    circ(x - r * 0.42, y - r * 0.62, r * 2.15, "url(#ps-sombra)") + `<ellipse cx="${n(x - r * 0.4)}" cy="${n(y - r * 0.6)}" rx="${n(r * 0.2)}" ry="${n(r * 0.36)}" fill="#fff" fill-opacity=".3" transform="rotate(24 ${n(x - r * 0.4)} ${n(y - r * 0.6)})"/></g>` +
    linea(contornoHuevo(x, y, r), luz, n(g * 1.1), ' stroke-opacity=".85"') + "</g>";
}
const PASCUA_DEFS = `<defs><radialGradient id="ps-sombra"><stop offset=".48" stop-color="#2A0A33" stop-opacity="0"/><stop offset="1" stop-color="#2A0A33" stop-opacity=".42"/></radialGradient>
<radialGradient id="ps-sol"><stop offset="0" stop-color="#FFF6DE"/><stop offset=".45" stop-color="#FFE0A0" stop-opacity=".85"/><stop offset=".72" stop-color="#F9B765" stop-opacity=".35"/><stop offset="1" stop-color="#F08A6A" stop-opacity="0"/></radialGradient></defs>`;
/* Mata de pasto: hojas curvas con raíz en y. */
function pasto(x0, x1, y, alto, paso, color, sem, w = 2) {
  const r = azar(sem); let d = "";
  for (let x = x0; x < x1; x += paso * (0.6 + r() * 0.8)) { const h = alto * (0.45 + r() * 0.75), i = (r() - 0.5) * h * 0.8; d += `M${n(x)} ${n(y)}q${n(i * 0.15)} ${n(-h * 0.6)} ${n(i)} ${n(-h)}`; }
  return linea(d, color, w);
}
const nubePuntos = (pts, color, w, o = "") => linea(pts.map(([x, y]) => punto(x, y)).join(""), color, w, o);
/* Palo borracho en flor: tronco en botella, espinas y copa rosada. */
function paloBorracho(x, yb, e, sem, tono = "#5B3A4E") {
  const r = azar(sem), h = 190 * e, yt = yb - h;
  let s = forma(`M${n(x - 20 * e)} ${n(yb + 6)}C${n(x - 44 * e)} ${n(yb - 50 * e)} ${n(x - 42 * e)} ${n(yb - 96 * e)} ${n(x - 15 * e)} ${n(yb - 140 * e)}C${n(x - 9 * e)} ${n(yb - 158 * e)} ${n(x - 10 * e)} ${n(yt + 14 * e)} ${n(x - 12 * e)} ${n(yt)}H${n(x + 12 * e)}C${n(x + 9 * e)} ${n(yt + 14 * e)} ${n(x + 9 * e)} ${n(yb - 158 * e)} ${n(x + 15 * e)} ${n(yb - 140 * e)}C${n(x + 42 * e)} ${n(yb - 96 * e)} ${n(x + 44 * e)} ${n(yb - 50 * e)} ${n(x + 20 * e)} ${n(yb + 6)}Z`, tono);
  s += linea(`M${n(x - 26 * e)} ${n(yb - 30 * e)}C${n(x - 36 * e)} ${n(yb - 66 * e)} ${n(x - 32 * e)} ${n(yb - 96 * e)} ${n(x - 14 * e)} ${n(yb - 128 * e)}`, "#F2A98A", n(3 * e), ' stroke-opacity=".7"');
  let b = "";
  const ramas = [[-1, 104, 58], [-0.55, 74, 92], [0.05, 22, 104], [0.6, 80, 86], [1, 108, 50], [-0.9, 60, 30], [0.9, 62, 28]];
  ramas.forEach(([, a, c], i) => { const sg = [-1, -1, 1, 1, 1, -1, 1][i]; b += `M${n(x)} ${n(yt + 10 * e)}Q${n(x + sg * a * 0.35 * e)} ${n(yt - c * 0.25 * e)} ${n(x + sg * a * e)} ${n(yt - c * e)}`; });
  s += linea(b, tono, n(6.5 * e));
  let t = ""; for (let i = 0; i < 15; i++) { const v = 0.12 + r() * 0.55, q = (r() - 0.5) * 50 * e * (v < 0.5 ? 1 : 0.55); t += `M${n(x + q)} ${n(yb - h * v)}l${n(2.4 * e)} ${n(-6 * e)}l${n(2.4 * e)} ${n(6 * e)}z`; }
  s += forma(t, "#3E2438");
  const capa = (q, dy, k) => { const p = []; for (let i = 0; i < q; i++) { const [, a, c] = ramas[Math.floor(r() * 5)], sg = r() < 0.5 ? -1 : 1, u = r() * 6.283, m = Math.sqrt(r()) * 46 * e * k; p.push([x + sg * a * e * (0.35 + r() * 0.65) + m * Math.cos(u), yt - c * e * (0.75 + r() * 0.3) + dy * e + m * 0.62 * Math.sin(u)]); } return p; };
  s += nubePuntos(capa(70, 12, 1.05), "#8E2C6E", n(17 * e)) + nubePuntos(capa(95, 2, 1.08), "#D0569C", n(13 * e)) + nubePuntos(capa(85, -6, 1), "#F08FBE", n(10 * e)) + nubePuntos(capa(48, -13, 0.92), "#FFD3E2", n(6.5 * e));
  return s;
}
/* Tapetí, el conejo silvestre del nordeste, de perfil y mirando a la derecha. */
function tapeti(x, y, e) {
  const o = "#6E4630", c = "#A06C48", l = "#FFD9A0";
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${e})">` +
    circ(-37, -13, 7, "#F6E3CC") + forma("M-38 0C-46 -20 -34 -44 -8 -47C4 -49 14 -52 20 -56C28 -44 30 -26 25 -10L28 0Z", c) +
    forma("M-36 0C-42 -22 -22 -36 -8 -27C4 -18 2 -4 -4 0Z", o, ' fill-opacity=".55"') + forma("M-20 0C-20 -6 -2 -7 6 0Z", c) + forma("M14 0C12 -14 14 -24 20 -28L29 -20C27 -12 28 -6 34 0Z", c) +
    forma("M15 -73C6 -92 4 -106 9 -110C16 -108 24 -92 25 -76Z", o) + forma("M22 -74C18 -94 20 -108 26 -111C33 -106 34 -90 32 -75Z", c) + forma("M25 -78C23 -92 24 -101 27 -104C30 -100 30 -90 29 -78Z", "#E9A79A") +
    forma("M10 -60C10 -74 22 -80 33 -77C43 -74 51 -66 50 -59C48 -51 38 -48 28 -48C18 -48 11 -52 10 -60Z", c) + forma("M50 -60C47 -52 38 -49 30 -49C36 -54 44 -56 50 -60Z", "#F6E3CC") + circ(34, -65, 3.1, C.tinta) + circ(35, -66, 1, C.blanco) + circ(50, -61, 1.8, C.tinta) +
    linea("M-37 -22C-32 -38 -18 -46 -6 -47M26 -110C32 -106 34 -92 32 -77C42 -74 50 -67 50 -60", l, 2, ' stroke-opacity=".9"') + linea("M44 -57l13 -2M44 -56l12 3", "#F6E3CC", 0.8, ' stroke-opacity=".7"') + "</g>";
}
/* Vaso de precipitados con tintura y un huevo a medio teñir. */
function vasoTintura(x, yb, e, liquido, claro, base, id) {
  const w = 34 * e, h = 74 * e, ys = yb - h * 0.62;
  return huevo(x + 2 * e, yb - 27 * e, 19 * e, base, [["liso", 0.02, 1.2, liquido, liquido]], id, 8) +
    forma(`M${n(x - w)} ${n(ys)}H${n(x + w)}V${n(yb - 6 * e)}Q${n(x + w)} ${n(yb)} ${n(x + w - 6 * e)} ${n(yb)}H${n(x - w + 6 * e)}Q${n(x - w)} ${n(yb)} ${n(x - w)} ${n(yb - 6 * e)}Z`, liquido, ' fill-opacity=".72"') +
    `<ellipse cx="${n(x)}" cy="${n(ys)}" rx="${n(w)}" ry="${n(4.4 * e)}" fill="${claro}" fill-opacity=".75"/>` +
    linea(`M${n(x - w - 5 * e)} ${n(yb - h - 3 * e)}L${n(x - w)} ${n(yb - h + 3 * e)}V${n(yb - 6 * e)}Q${n(x - w)} ${n(yb)} ${n(x - w + 6 * e)} ${n(yb)}H${n(x + w - 6 * e)}Q${n(x + w)} ${n(yb)} ${n(x + w)} ${n(yb - 6 * e)}V${n(yb - h)}`, "#FFF4E2", n(2.4 * e), ' stroke-opacity=".95"') +
    `<ellipse cx="${n(x)}" cy="${n(yb - h)}" rx="${n(w)}" ry="${n(4.4 * e)}" fill="none" stroke="#FFF4E2" stroke-width="${n(1.6 * e)}" stroke-opacity=".8"/>` +
    linea([0.24, 0.36, 0.48, 0.6, 0.72].map((k, i) => `M${n(x + w - 3 * e)} ${n(yb - h * k)}h${n(-(i % 2 ? 9 : 14) * e)}`).join(""), "#FFF4E2", n(1.5 * e), ' stroke-opacity=".85"');
}
const GUARDAS_MAYOR = [
  ["puntos", -1.2, -1.04, null, C.amb300, 5], ["zig", -1.04, -0.84, C.vir600, C.amb100, 9], ["ondas", -0.8, -0.5, C.blanco, C.cob500, 9],
  ["anillos", -0.46, 0.0, C.mau700, "#FFE3A3", 7], ["rombos", 0.03, 0.17, C.amb400, "#8C1F4F", 13], ["picos", 0.2, 0.52, C.vir50, C.vir600], ["zig", 0.55, 0.7, "#D8434E", C.amb50, 11], ["puntos", 0.72, 0.86, null, C.amb300, 7],
];
const HUEVITOS = [
  [C.vir300, [["zig", -0.6, -0.25, C.blanco, C.vir700, 6], ["puntos", 0, 0.3, null, C.blanco, 5]]],
  [C.amb300, [["ondas", -0.55, 0, "#D8434E", C.amb50, 7], ["rombos", 0.15, 0.5, null, "#D8434E", 5]]],
  [C.cob300, [["rombos", -0.7, -0.3, null, C.blanco, 4], ["zig", -0.15, 0.25, C.cob700, C.amb100, 6]]],
  ["#F08FBE", [["puntos", -0.8, -0.45, null, C.blanco, 4], ["onda", -0.3, 0.2, C.mau700, C.amb100, 7], ["puntos", 0.35, 0.65, null, C.blanco, 5]]],
  [C.blanco, [["anillos", -0.5, 0.2, null, C.mau500, 4], ["zig", 0.35, 0.6, null, C.vir600, 7]]],
];
const huevito = (i, x, y, r, id, giro) => huevo(x, y - r, r, HUEVITOS[i][0], HUEVITOS[i][1], id, giro);
function pascuasEscena() {
  const r = azar(31);
  let s = PASCUA_DEFS;
  for (let i = 0; i < 26; i++) s += circ(-700 + r() * 1400, -108 + r() * 110, 0.8 + r(), "#FBE4F4", ` class="chispa chispa--${i % 4}" fill-opacity=".6"`);
  /* sol naciente */
  s += circ(322, 210, 470, "url(#ps-sol)", ' class="aura"');
  let rayos = ""; for (let i = 0; i < 24; i++) { const a = -Math.PI * (i + 0.5) / 24, A = 262 + (i % 2) * 14, B = A + 46 + (i % 3) * 30; rayos += `M${n(322 + A * Math.cos(a))} ${n(238 + A * Math.sin(a))}L${n(322 + B * Math.cos(a))} ${n(238 + B * Math.sin(a))}`; }
  s += linea(rayos, "#FFE9BE", 3, ' stroke-opacity=".55" class="aura"') + circ(322, 238, 236, "#FFE7B0") + circ(322, 238, 214, "#FFF3D2");
  /* lomadas */
  s += forma("M-2000 330C-1500 300 -900 336 -640 322C-420 310 -250 282 -40 306C120 322 240 330 420 306C560 288 700 300 860 314C1400 340 2000 300 2640 320V470H-2000Z", "#B4577F");
  const q = azar(8), lej = ["", "", ""]; for (let x = -725; x < 720; x += 5 + q() * 9) { if (Math.sin(x / 47) + Math.sin(x / 19) < -0.5) continue; lej[Math.floor(q() * 3)] += punto(x, 326 + 9 * Math.sin(x / 130) - q() * 9); }
  s += linea(lej[0], "#9C4474", 24) + linea(lej[1], "#93406F", 17) + linea(lej[2], "#A34B79", 12);
  s += forma("M-2000 372C-1400 340 -900 372 -600 352C-380 338 -160 340 60 356C260 370 420 366 600 350C760 338 1100 360 2640 350V470H-2000Z", "#5E6B3C");
  s += pasto(-740, 720, 358, 15, 7, "#8FA04E", 3, 1.6);
  s += paloBorracho(-34, 356, 0.52, 9, "#5B3450") + paloBorracho(602, 372, 1.02, 4);
  /* el huevo mayor */
  s += `<ellipse cx="322" cy="396" rx="176" ry="20" fill="#26331C" fill-opacity=".55"/>`;
  s += huevo(322, 246, 146, "#A6315F", GUARDAS_MAYOR, "ps-mayor", 0, "#FFF0CC");
  /* primer plano */
  s += forma("M-2000 400C-1300 384 -800 404 -520 394C-300 386 -60 392 120 398C300 406 460 402 640 392C900 380 1500 402 2640 392V470H-2000Z", "#3C5230");
  s += pasto(-740, 720, 402, 22, 6, "#6E8B3D", 5, 2.2);
  s += tapeti(112, 408, 0.96) + pasto(66, 158, 412, 13, 6, "#6E8B3D", 77, 2.2);
  s += vasoTintura(528, 422, 1.02, C.cob500, C.cob300, C.amb50, "ps-v1") + vasoTintura(606, 430, 0.86, "#D8434E", C.rojoClaro, C.amb50, "ps-v2");
  [[4, -640, 420, 15, -16], [0, -596, 434, 22, 11], [3, -372, 432, 25, -13], [1, -332, 426, 16, 18], [2, -118, 422, 17, 12], [0, 2, 436, 21, -12], [4, 40, 434, 25, 13], [1, 196, 436, 24, -12], [2, 240, 438, 18, 16], [3, 452, 434, 23, 10]].forEach(([i, x, y, k, g], j) => { s += huevito(i, x, y, k, "ps-h" + j, g); });
  s += forma("M-2000 432C-1000 424 -400 436 100 430C500 426 1200 436 2640 428V470H-2000Z", "#24381F") + pasto(-740, 720, 444, 26, 5.4, "#4F6E2F", 12, 2.6);
  /* flores caídas y macachines */
  const fl = []; for (let i = 0; i < 46; i++) fl.push([-720 + r() * 1430, 405 + r() * 30]);
  s += nubePuntos(fl.slice(0, 26), "#F7A9CB", 5) + nubePuntos(fl.slice(26), C.amb300, 4.4);
  let mar = ""; [[150, 210, "#D0569C"], [66, 258, C.amb100], [474, 40, "#F08FBE"]].forEach(([x, y, c], i) => { mar += `<g class="pendulo pendulo--${i}">` + forma(`M${x} ${y}c-4 -13 -20 -13 -17 -2c1 6 9 7 17 2zM${x} ${y}c4 -13 20 -13 17 -2c-1 6 -9 7 -17 2zM${x} ${y}c-9 2 -13 11 -7 13c4 1 7 -6 7 -13zM${x} ${y}c9 2 13 11 7 13c-4 1 -7 -6 -7 -13z`, c) + linea(`M${x} ${y - 4}v13`, "#4A1254", 1.8) + "</g>"; });
  s += mar;
  guardar("pascuas-escena", svg(640, 440, s, ' class="escena"'));
}

/* ── HALLOWEEN ──────────────────────────────────────────────── */
const HALL_DEFS = `<defs><radialGradient id="hw-luna"><stop offset="0" stop-color="#FFF6DE"/><stop offset=".7" stop-color="#FFE3A3"/><stop offset="1" stop-color="#F6C25B"/></radialGradient>
<radialGradient id="hw-aura"><stop offset=".3" stop-color="#F6C25B" stop-opacity=".5"/><stop offset=".62" stop-color="#DD6E54" stop-opacity=".2"/><stop offset="1" stop-color="#A347B2" stop-opacity="0"/></radialGradient>
<radialGradient id="hw-fuego" cx=".5" cy=".62" r=".7"><stop offset="0" stop-color="#FFFBE6"/><stop offset=".45" stop-color="#FFE07A"/><stop offset="1" stop-color="#F79A1E"/></radialGradient>
<radialGradient id="hw-brillo"><stop offset="0" stop-color="#FFC94A" stop-opacity=".6"/><stop offset=".5" stop-color="#F2872E" stop-opacity=".2"/><stop offset="1" stop-color="#F2872E" stop-opacity="0"/></radialGradient>
<radialGradient id="hw-verde"><stop offset="0" stop-color="#C9FF9A" stop-opacity=".75"/><stop offset=".5" stop-color="#6FCB6A" stop-opacity=".25"/><stop offset="1" stop-color="#6FCB6A" stop-opacity="0"/></radialGradient>
<radialGradient id="hw-bruma"><stop offset="0" stop-color="#E7B7EE"/><stop offset="1" stop-color="#E7B7EE" stop-opacity="0"/></radialGradient>
<linearGradient id="hw-g" x2="0" y2="1"><stop offset="0" stop-color="#FFA33C"/><stop offset=".55" stop-color="#EE7415"/><stop offset="1" stop-color="#A83C06"/></linearGradient></defs>`;
/* Calabaza de gajos. (x, y) es el centro y R el semialto; `tallado`
   recibe el trazado del calado en unidades de R. */
function calabaza(x, y, R, tallado, giro = 0) {
  const gajo = (dx, rx, ry, f, o = "") => `<ellipse cx="${n(x + dx * R)}" cy="${n(y)}" rx="${n(rx * R)}" ry="${n(ry * R)}" fill="${f}"${o}/>`;
  let s = circ(x, y + R * 0.1, R * 2.1, "url(#hw-brillo)") + `<ellipse cx="${n(x)}" cy="${n(y + R * 0.93)}" rx="${n(R * 1.25)}" ry="${n(R * 0.16)}" fill="#0E0418" fill-opacity=".6"/>`;
  [[0.86, 0.46, 0.8], [0.6, 0.5, 0.92], [0.31, 0.46, 0.985]].forEach(([d, rx, ry]) => { for (const k of [-1, 1]) s += gajo(k * d, rx, ry, "url(#hw-g)", ` stroke="#8E3106" stroke-width="${n(R * 0.022)}"`); });
  s += gajo(0, 0.4, 1, "url(#hw-g)", ` stroke="#8E3106" stroke-width="${n(R * 0.022)}"`);
  s += [[-0.98, 0.5, -0.5], [-0.66, 0.6, -0.68], [-0.3, 0.6, -0.8]].map(([d, h, t]) => linea(`M${n(x + d * R)} ${n(y + t * R)}q${n(-0.13 * R)} ${n(h * 0.35 * R)} ${n(-0.12 * R)} ${n(h * 0.8 * R)}`, "#FFD08A", n(R * 0.035), ' stroke-opacity=".6"')).join("");
  s += forma(`M${n(x - 0.17 * R)} ${n(y - 0.9 * R)}C${n(x - 0.07 * R)} ${n(y - 1.05 * R)} ${n(x - 0.1 * R)} ${n(y - 1.2 * R)} ${n(x - 0.22 * R)} ${n(y - 1.34 * R)}L${n(x - 0.02 * R)} ${n(y - 1.4 * R)}C${n(x + 0.08 * R)} ${n(y - 1.22 * R)} ${n(x + 0.08 * R)} ${n(y - 1.05 * R)} ${n(x + 0.2 * R)} ${n(y - 0.9 * R)}Q${n(x)} ${n(y - 0.82 * R)} ${n(x - 0.17 * R)} ${n(y - 0.9 * R)}Z`, "#4E6B2A") + linea(`M${n(x - 0.1 * R)} ${n(y - 1.34 * R)}Q${n(x + 0.02 * R)} ${n(y - 1.12 * R)} ${n(x - 0.02 * R)} ${n(y - 0.92 * R)}`, "#A9C46A", n(R * 0.035), ' stroke-opacity=".7"');
  s += `<g transform="translate(${n(x)} ${n(y)}) scale(${n(R)})"><path d="${tallado}" fill="#6E2204" stroke="#6E2204" stroke-width=".075" stroke-linejoin="round" fill-rule="evenodd"/><path class="vela" d="${tallado}" fill="url(#hw-fuego)" fill-rule="evenodd" transform="translate(-.018 .02)"/></g>`;
  return giro ? `<g transform="rotate(${giro} ${n(x)} ${n(y + R)})">${s}</g>` : s;
}
const CARA = "M-.72 -.16C-.62 -.44 -.44 -.58 -.3 -.62C-.2 -.4 -.16 -.22 -.17 -.08C-.36 -.02 -.58 -.05 -.72 -.16ZM.72 -.16C.62 -.44 .44 -.58 .3 -.62C.2 -.4 .16 -.22 .17 -.08C.36 -.02 .58 -.05 .72 -.16ZM0 -.02L.1 .15L-.1 .15Z" +
  "M-.86 .1C-.68 .24 -.56 .28 -.46 .3L-.42 .44L-.27 .34C-.18 .36 -.1 .36 -.06 .36L0 .5L.06 .36C.1 .36 .18 .36 .27 .34L.42 .44L.46 .3C.56 .28 .68 .24 .86 .1C.8 .46 .6 .68 .38 .77L.32 .62L.16 .8C.05 .82 -.05 .82 -.16 .8L-.3 .64L-.4 .76C-.62 .66 -.8 .46 -.86 .1Z";
const TALLA_MATRAZ = "M-.13 -.6H.13V-.5H.08V-.16L.46 .42C.54 .56 .46 .66 .34 .66H-.34C-.46 .66 -.54 .56 -.46 .42L-.08 -.16V-.5H-.13ZM-.2 .24C-.08 .16 .06 .32 .2 .24L.31 .44C.35 .52 .32 .55 .26 .55H-.26C-.32 .55 -.35 .52 -.31 .44Z";
const TALLA_ANILLO = (() => { const h = (r) => Array.from({ length: 6 }, (_, i) => { const a = (i * Math.PI) / 3 - Math.PI / 2; return (i ? "L" : "M") + (r * Math.cos(a)).toFixed(3) + " " + (r * Math.sin(a) + 0.04).toFixed(3); }).join("") + "Z"; const c = (r, k) => `M${-r} .04A${r} ${r} 0 1 ${k} ${r} .04A${r} ${r} 0 1 ${k} ${-r} .04Z`; return h(0.66) + h(0.52) + c(0.33, 1) + c(0.22, 0); })();
function murcielago(x, y, e, k, f = "#1A0726") {
  return `<g class="pendulo pendulo--${k % 3}">` + forma(`M${n(x)} ${n(y - 5 * e)}L${n(x + 3 * e)} ${n(y - 11 * e)}L${n(x + 5 * e)} ${n(y - 4 * e)}C${n(x + 14 * e)} ${n(y - 6 * e)} ${n(x + 20 * e)} ${n(y - 16 * e)} ${n(x + 24 * e)} ${n(y - 20 * e)}C${n(x + 34 * e)} ${n(y - 16 * e)} ${n(x + 44 * e)} ${n(y - 6 * e)} ${n(x + 48 * e)} ${n(y + 6 * e)}C${n(x + 40 * e)} ${n(y)} ${n(x + 34 * e)} ${n(y + 1 * e)} ${n(x + 30 * e)} ${n(y + 7 * e)}C${n(x + 24 * e)} ${n(y + 1 * e)} ${n(x + 16 * e)} ${n(y + 3 * e)} ${n(x + 12 * e)} ${n(y + 11 * e)}C${n(x + 8 * e)} ${n(y + 7 * e)} ${n(x + 3 * e)} ${n(y + 9 * e)} ${n(x)} ${n(y + 16 * e)}C${n(x - 3 * e)} ${n(y + 9 * e)} ${n(x - 8 * e)} ${n(y + 7 * e)} ${n(x - 12 * e)} ${n(y + 11 * e)}C${n(x - 16 * e)} ${n(y + 3 * e)} ${n(x - 24 * e)} ${n(y + 1 * e)} ${n(x - 30 * e)} ${n(y + 7 * e)}C${n(x - 34 * e)} ${n(y + 1 * e)} ${n(x - 40 * e)} ${n(y)} ${n(x - 48 * e)} ${n(y + 6 * e)}C${n(x - 44 * e)} ${n(y - 6 * e)} ${n(x - 34 * e)} ${n(y - 16 * e)} ${n(x - 24 * e)} ${n(y - 20 * e)}C${n(x - 20 * e)} ${n(y - 16 * e)} ${n(x - 14 * e)} ${n(y - 6 * e)} ${n(x - 5 * e)} ${n(y - 4 * e)}L${n(x - 3 * e)} ${n(y - 11 * e)}Z`, f) + "</g>";
}
/* Ñacurutú, el búho grande del monte, posado de frente. */
function nacurutu(x, y, e) {
  const o = "#2A1038", c = "#6B4A6E", l = "#C9A0B8";
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${e})">` + forma("M-22 -10C-26 -40 -22 -62 -20 -72L-23 -92L-10 -82Q0 -86 10 -82L23 -92L20 -72C22 -62 26 -40 22 -10C16 6 8 12 0 14C-8 12 -16 6 -22 -10Z", o) + forma("M-12 -46C-14 -24 -10 -4 0 4C10 -4 14 -24 12 -46Z", c) +
    linea("M-8 -38l4 4l4 -4l4 4l4 -4M-8 -28l4 4l4 -4l4 4l4 -4M-7 -18l3.5 4l3.5 -4l3.5 4l3.5 -4", l, 1.6, ' stroke-opacity=".8"') + circ(-9, -64, 9.5, c) + circ(9, -64, 9.5, c) + circ(-9, -64, 6.4, C.amb300) + circ(9, -64, 6.4, C.amb300) + circ(-9, -64, 3, C.tinta) + circ(9, -64, 3, C.tinta) + forma("M-3 -60L3 -60L0 -51Z", l) +
    linea("M-6 12v6M-10 11v5M6 12v6M10 11v5", l, 2.4) + "</g>";
}
/* Rama que se afina y se bifurca: devuelve trazos por grosor. */
function ramaje(x, y, a, L, w, r, cubos) {
  const x1 = x + L * Math.cos(a), y1 = y + L * Math.sin(a), k = Math.max(1.2, Math.round(w * 2) / 2);
  (cubos[k] ||= []).push(`M${n(x)} ${n(y)}Q${n((x + x1) / 2 + (r() - 0.5) * L * 0.35)} ${n((y + y1) / 2 + (r() - 0.5) * L * 0.35)} ${n(x1)} ${n(y1)}`);
  if (w < 1.5 || L < 10) return;
  const h = r() < 0.35 ? 3 : 2;
  for (let i = 0; i < h; i++) ramaje(x1, y1, a + (i - (h - 1) / 2) * (0.75 + r() * 0.35) + (r() - 0.5) * 0.3, L * (0.66 + r() * 0.18), w * 0.64, r, cubos);
}
function erlenmeyerVapor(x, yb, e) {
  const d = `M${n(x - 9 * e)} ${n(yb - 78 * e)}V${n(yb - 50 * e)}L${n(x - 35 * e)} ${n(yb - 8 * e)}Q${n(x - 38 * e)} ${n(yb)} ${n(x - 29 * e)} ${n(yb)}H${n(x + 29 * e)}Q${n(x + 38 * e)} ${n(yb)} ${n(x + 35 * e)} ${n(yb - 8 * e)}L${n(x + 9 * e)} ${n(yb - 50 * e)}V${n(yb - 78 * e)}`;
  let s = circ(x, yb - 30 * e, 92 * e, "url(#hw-verde)") + forma(d + "Z", "#CFF5E4", ' fill-opacity=".16"') + forma(`M${n(x - 22 * e)} ${n(yb - 29 * e)}Q${n(x)} ${n(yb - 35 * e)} ${n(x + 22 * e)} ${n(yb - 29 * e)}L${n(x + 34 * e)} ${n(yb - 8 * e)}Q${n(x + 36 * e)} ${n(yb - 1)} ${n(x + 29 * e)} ${n(yb - 1)}H${n(x - 29 * e)}Q${n(x - 36 * e)} ${n(yb - 1)} ${n(x - 34 * e)} ${n(yb - 8 * e)}Z`, "#7BDB5A") + linea(d, "#EAFFE0", n(2.6 * e)) + linea(`M${n(x - 14 * e)} ${n(yb - 78 * e)}h${n(28 * e)}`, "#EAFFE0", n(4 * e));
  [[-12, 14, 4], [6, 20, 5.5], [16, 9, 3], [-2, 8, 2.6]].forEach(([dx, dy, q], i) => { s += circ(x + dx * e, yb - dy * e, q * e, "#E4FFC9", ` fill-opacity=".85" class="burbuja burbuja--${i % 3}"`); });
  const v = (o, w, op, k) => linea(`M${n(x + o * e)} ${n(yb - 84 * e)}c${n(-16 * e)} ${n(-18 * e)} ${n(16 * e)} ${n(-30 * e)} ${n(2 * e)} ${n(-52 * e)}c${n(-14 * e)} ${n(-20 * e)} ${n(14 * e)} ${n(-28 * e)} ${n(4 * e)} ${n(-46 * e)}`, "#B6F59A", n(w * e), ` stroke-opacity="${op}" class="pendulo pendulo--${k}"`);
  return s + v(-3, 13, ".22", 0) + v(3, 7, ".35", 1) + v(0, 3, ".6", 2);
}
/* Farolito de papel con vela adentro. */
function farolito(x, y0, l, e, a, b, k) {
  const y = y0 + l, h = 44 * e, w = 19 * e;
  return `<g class="pendulo pendulo--${k % 3}">` + linea(`M${x} ${n(y0)}V${n(y)}`, "#1A0726", 1.6) + circ(x, y + h / 2, 62 * e, "url(#hw-brillo)") + forma(`M${n(x - w * 0.6)} ${n(y)}C${n(x - w * 1.35)} ${n(y + h * 0.25)} ${n(x - w * 1.35)} ${n(y + h * 0.75)} ${n(x - w * 0.6)} ${n(y + h)}H${n(x + w * 0.6)}C${n(x + w * 1.35)} ${n(y + h * 0.75)} ${n(x + w * 1.35)} ${n(y + h * 0.25)} ${n(x + w * 0.6)} ${n(y)}Z`, a) +
    `<ellipse cx="${n(x)}" cy="${n(y + h * 0.56)}" rx="${n(w * 0.62)}" ry="${n(h * 0.36)}" fill="#FFF1BE" fill-opacity=".85" class="chispa chispa--${k % 4}"/>` + linea([0.2, 0.4, 0.6, 0.8].map((q) => { const u = w * (0.6 + 0.56 * Math.sin(Math.PI * q)); return `M${n(x - u)} ${n(y + h * q)}Q${n(x)} ${n(y + h * q + 4 * e)} ${n(x + u)} ${n(y + h * q)}`; }).join(""), b, n(1.5 * e), ' stroke-opacity=".7"') +
    forma(`M${n(x - w * 0.68)} ${n(y - 4 * e)}h${n(w * 1.36)}v${n(5 * e)}h${n(-w * 1.36)}zM${n(x - w * 0.68)} ${n(y + h - e)}h${n(w * 1.36)}v${n(5 * e)}h${n(-w * 1.36)}z`, "#2A1038") + "</g>";
}
function halloweenEscena() {
  const r = azar(13);
  let s = HALL_DEFS;
  for (let i = 0; i < 46; i++) s += circ(-710 + r() * 1410, -110 + r() * 300, 0.7 + r() * 1.2, "#F3DBF6", ` class="chispa chispa--${i % 4}" fill-opacity=".55"`);
  /* luna llena */
  s += circ(338, 92, 330, "url(#hw-aura)", ' class="aura"') + circ(338, 92, 152, "url(#hw-luna)");
  [[290, 40, 22], [384, 128, 30], [308, 134, 14], [396, 40, 12], [342, 74, 9], [268, 100, 10]].forEach(([x, y, q]) => { s += circ(x, y, q, "#E9B24E", ' fill-opacity=".38"') + circ(x + q * 0.14, y + q * 0.16, q * 0.8, "#FFE9B8", ' fill-opacity=".35"'); });
  /* monte lejano */
  const q = azar(5), m = ["", "", ""];
  for (let x = -725; x < 720; x += 4 + q() * 7) m[Math.floor(q() * 3)] += punto(x, 318 - 14 * Math.abs(Math.sin(x / 90)) - q() * 16);
  s += linea(m[0], "#4C1C63", 34) + linea(m[1], "#481A5E", 24) + linea(m[2], "#531F6B", 15) + forma("M-2000 318H2640V470H-2000Z", "#4A1B61");
  /* bruma */
  for (const [x, y, w, o] of [[-520, 330, 260, 0.16], [-150, 344, 320, 0.2], [330, 326, 420, 0.22], [640, 350, 200, 0.18]]) s += `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="22" fill="url(#hw-bruma)" fill-opacity="${o * 3.2}"/>`;
  s += forma("M-2000 366C-1300 346 -760 372 -420 356C-160 344 80 366 330 360C520 356 720 344 1000 354C1500 366 2000 352 2640 362V470H-2000Z", "#2C0E3E");
  /* alambrado */
  let pos = ""; for (let x = -690; x < 60; x += 92) pos += `M${x} 398L${x + (x % 3) * 2 + 2} 326`;
  s += linea("M-2000 340C-900 344 -300 338 60 344M-2000 360C-900 364 -300 356 60 364", "#1A0726", 1.8) + linea(pos, "#1A0726", 8);
  /* algarrobo seco */
  const cub = {}, t = azar(27);
  s += forma("M590 400C606 330 596 250 612 170C616 130 628 90 634 40L664 44C660 110 664 180 668 240C674 310 680 360 712 404Z", "#1A0726");
  ramaje(618, 170, -2.5, 92, 13, t, cub); ramaje(640, 60, -1.95, 74, 12, t, cub); ramaje(656, 60, -0.9, 70, 11, t, cub); ramaje(664, 190, -0.6, 60, 9, t, cub);
  s += Object.entries(cub).map(([w, d]) => linea(d.join(""), "#1A0726", w)).join("");
  s += linea("M626 118C560 78 500 62 440 60C392 58 352 66 316 52M470 60C452 40 430 32 408 12M372 60C352 74 338 76 322 82M540 78C520 56 512 34 508 8M508 34C496 20 484 16 474 -4", "#1A0726", 7) + linea("M626 118C580 86 540 72 500 66", "#1A0726", 15) + linea("M316 52C300 46 288 48 274 38M322 82C308 86 300 94 290 96M408 12C400 0 398 -8 384 -18M414 18C420 4 420 -6 428 -16M508 8C506 -8 512 -18 508 -34M474 -4C466 -14 466 -24 456 -30", "#1A0726", 3);
  s += nacurutu(424, 41, 0.86);
  s += farolito(352, 63, 26, 0.8, "#E4555F", "#7A1220", 0) + farolito(492, 64, 44, 1, "#9A3FB0", "#3E0F4B", 1) + farolito(562, 88, 22, 0.86, "#1F9A73", "#06382A", 2);
  [[196, 40, 1.05], [92, -18, 0.8], [232, 128, 0.62], [30, 66, 0.5]].forEach(([x, y, e], k) => { s += murcielago(x, y, e, k); });
  /* primer plano */
  s += forma("M-2000 398C-1200 386 -700 402 -300 392C0 386 240 398 460 394C640 390 1000 398 2640 390V470H-2000Z", "#1B0828");
  s += calabaza(118, 368, 50, TALLA_MATRAZ, -6) + calabaza(548, 366, 54, TALLA_ANILLO, 5) + calabaza(328, 302, 112, CARA);
  s += calabaza(446, 402, 29, CARA, 7) + calabaza(-268, 398, 27, CARA, -5) + calabaza(-318, 404, 19, TALLA_ANILLO, 6) + calabaza(-604, 404, 24, TALLA_MATRAZ, -4);
  s += pasto(-740, 720, 442, 30, 6, "#0E0418", 6, 2.6) + forma("M-2000 436H2640V470H-2000Z", "#0E0418");
  s += erlenmeyerVapor(208, 432, 0.98);
  const hj = azar(3); let h1 = "", h2 = ""; for (let i = 0; i < 34; i++) { const x = -700 + hj() * 1400, y = 402 + hj() * 28, d = `M${n(x)} ${n(y)}q5 -6 11 -1q-5 6 -11 1z`; if (i % 2) h1 += d; else h2 += d; }
  s += forma(h1, "#C8581A") + forma(h2, "#8E3A6E");
  guardar("halloween-escena", svg(640, 440, s, ' class="escena"'));
}

/* ── 25 DE MAYO ─────────────────────────────────────────────── */
/* Cabildo de Buenos Aires en su estado actual: cinco arcos por planta,
   balcón corrido, tejas, frontis curvo y torre con reloj. Origen: centro
   de la fachada, a nivel de la plaza. */
function cabildo() {
  const w = "#FBFAF5", s1 = "#D9E0E6", s2 = "#B4C1CC", os = "#33424F", v = "#4A5965";
  const rect = (x, y, a, h, f, o = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(a)}" height="${n(h)}" fill="${f}"${o}/>`;
  const arco = (x, y0, y1, a, f) => forma(`M${n(x - a)} ${n(y1)}V${n(y0 + a)}A${n(a)} ${n(a)} 0 0 1 ${n(x + a)} ${n(y0 + a)}V${n(y1)}Z`, f);
  const pinaculo = (x, y, e) => forma(`M${n(x - 6 * e)} ${n(y)}h${n(12 * e)}l${n(-2 * e)} ${n(-5 * e)}c${n(4 * e)} ${n(-5 * e)} ${n(3 * e)} ${n(-12 * e)} ${n(-1.5 * e)} ${n(-15 * e)}l${n(-2.5 * e)} ${n(-9 * e)}l${n(-2.5 * e)} ${n(9 * e)}c${n(-4.5 * e)} ${n(3 * e)} ${n(-5.5 * e)} ${n(10 * e)} ${n(-1.5 * e)} ${n(15 * e)}z`, w) + linea(`M${n(x + 2.4 * e)} ${n(y - 6 * e)}c${n(3 * e)} ${n(-4 * e)} ${n(2 * e)} ${n(-10 * e)} ${n(-1.4 * e)} ${n(-13 * e)}`, s2, n(1.6 * e));
  let s = "";
  /* alas */
  s += rect(-226, -168, 452, 168, w) + rect(-226, -10, 452, 10, s1);
  /* tejado */
  s += forma("M-232 -168L-222 -186H222L232 -168Z", "#B4532F") + linea(Array.from({ length: 56 }, (_, i) => `M${n(-226 + i * 8.2)} -168l${n((i - 27.5) * -0.16)} -17`).join(""), "#8E3B20", 1.6) + linea("M-232 -168H232", "#D9805A", 2.6) + rect(-228, -166, 456, 5, s1);
  /* arcos de las dos plantas */
  for (const x of [-190, -120, 120, 190]) {
    s += arco(x, -146, -92, 20.5, s1) + arco(x, -142, -92, 17, os) + arco(x + 3, -138, -92, 14, v) + rect(x - 7, -122, 18, 30, os);
    s += arco(x, -72, 0, 20.5, s1) + arco(x, -68, 0, 17, os) + arco(x + 3, -64, 0, 14, v) + rect(x - 7, -46, 18, 46, os);
  }
  for (const x of [-155, 155, -222, 222]) s += rect(x - 4, -160, 8, 68, s1) + rect(x - 4, -78, 8, 78, s1);
  /* cuerpo central */
  s += rect(-78, -196, 156, 196, w) + rect(-78, -10, 156, 10, s1) + rect(-83, -178, 166, 6, s1) + rect(-83, -196, 166, 7, w) + rect(-83, -189, 166, 3, s2);
  for (const x of [-68, -46, 46, 68]) s += rect(x - 5, -172, 10, 80, s1) + rect(x - 5, -78, 10, 78, s1);
  s += arco(0, -164, -92, 28, s1) + arco(0, -157, -92, 23, w) + arco(0, -153, -92, 19, os) + arco(3, -148, -92, 15.5, v) + rect(-9, -128, 21, 36, os);
  s += arco(0, -74, 0, 26, s1) + arco(0, -70, 0, 20.5, os) + arco(4, -66, 0, 16.5, v) + rect(-10, -50, 23, 50, os);
  /* balcón corrido */
  s += rect(-232, -92, 464, 5, "#2C3944") + linea(Array.from({ length: 30 }, (_, i) => `M${n(-225 + i * 15.5)} -87v5`).join(""), "#2C3944", 3) + linea("M-230 -109H230" + Array.from({ length: 78 }, (_, i) => `M${n(-230 + i * 5.97)} -109V-92`).join(""), "#2C3944", 1.2) + rect(-230, -82, 460, 3, s2);
  /* frontis curvo */
  s += forma("M-80 -196V-206C-66 -206 -56 -210 -50 -222C-40 -242 -22 -250 0 -250C22 -250 40 -242 50 -222C56 -210 66 -206 80 -206V-196Z", w) + linea("M-78 -206C-64 -206 -55 -211 -49 -222C-39 -241 -21 -248 0 -248C21 -248 39 -241 49 -222C55 -211 64 -206 78 -206", s2, 2.6) + linea("M-46 -204C-40 -226 -24 -236 0 -236C24 -236 40 -226 46 -204", s1, 3);
  /* torre */
  s += rect(-45, -384, 90, 148, w) + forma("M18 -384H45V-226C38 -236 30 -242 18 -246Z", s1, ' fill-opacity=".85"') + rect(-50, -300, 100, 5, s1) + rect(-50, -306, 100, 6, w);
  s += forma("M-50 -196V-206C-44 -210 -40 -216 -36 -222C-26 -240 -14 -244 0 -244C14 -244 26 -240 36 -222C40 -216 44 -210 50 -206V-196Z", w) + linea("M-46 -204C-40 -226 -24 -238 0 -238C24 -238 40 -226 46 -204", s1, 3);
  s += circ(0, -274, 15, s2) + circ(0, -274, 13, "#FDFCF7") + linea(Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return `M${n(10 * Math.cos(a))} ${n(-274 + 10 * Math.sin(a))}L${n(11.6 * Math.cos(a))} ${n(-274 + 11.6 * Math.sin(a))}`; }).join(""), os, 1.5) + linea("M0 -274V-283M0 -274L6 -270", os, 1.8);
  s += arco(0, -368, -316, 17, s1) + arco(0, -364, -316, 13.5, os) + forma("M-8 -330C-8 -344 -5 -350 0 -350C5 -350 8 -344 8 -330L11 -325H-11Z", "#C79A4B") + circ(0, -323, 2.6, "#C79A4B");
  s += rect(-51, -390, 102, 8, w) + rect(-51, -383, 102, 3, s2) + rect(-47, -398, 94, 8, w) + rect(20, -398, 27, 8, s1);
  s += forma("M-36 -398C-36 -424 -20 -434 0 -434C20 -434 36 -424 36 -398Z", w) + forma("M12 -432C27 -428 36 -419 36 -398H22C22 -414 20 -424 12 -432Z", s1);
  s += pinaculo(-44, -397, 0.86) + pinaculo(44, -397, 0.86) + pinaculo(-72, -206, 1) + pinaculo(72, -206, 1) + pinaculo(0, -432, 0.7) + linea("M0 -452V-472M-6 -464H6", os, 2);
  return s;
}
/* Gente de la plaza bajo el paraguas. */
function vecino(x, y, e, tipo, ropa, tela, claro, gira = 0) {
  const p = "#E2B08C", os = "#1C2733";
  let s = `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(22 * e)}" ry="${n(3.6 * e)}" fill="#122434" fill-opacity=".45"/>`;
  const g = (d) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => `${n(x + a * e)} ${n(y + b * e)}`);
  if (tipo === "galera") {
    s += forma(g("M-9 0L-8 -34L8 -34L9 0L3 0L0 -28L-3 0Z"), os) + forma(g("M-15 -22C-17 -44 -13 -58 -7 -62L7 -62C13 -58 17 -44 15 -22C8 -18 -8 -18 -15 -22Z"), ropa) + linea(g("M0 -46L0 -21"), claro, n(1.2 * e), ' stroke-opacity=".5"') + forma(g("M-5 -62L5 -62L2 -46L-2 -46Z"), "#F4EFE4") + forma(g("M-4 -59L4 -59L3 -55L-3 -55Z"), "#8E3350");
    s += circ(x, y - 69 * e, 7 * e, p) + forma(g("M-7.4 -74L-7.4 -66L-5 -66L-4.6 -74ZM7.4 -74L7.4 -66L5 -66L4.6 -74Z"), "#4A2C20") + forma(g("M-14 -73L14 -73L13 -76L8 -76L9 -92L-9 -92L-8 -76L-13 -76Z"), os) + forma(g("M-8 -77L8 -77L8 -80L-8 -80Z"), ropa);
    s += escarapela(x - 8 * e, y - 50 * e, 4 * e);
  } else {
    s += forma(g("M-6 -46C-12 -34 -22 -14 -25 0L25 0C22 -14 12 -34 6 -46Z"), ropa) + linea(g("M-3 -44L-9 -2M3 -44L9 -2M0 -44L0 -2"), claro, n(1.3 * e), ' stroke-opacity=".45"') + linea(g("M-23 -5L23 -5"), claro, n(2 * e), ' stroke-opacity=".7"');
    s += forma(g("M-10 -40C-13 -54 -9 -62 0 -62C9 -62 13 -54 10 -40C4 -37 -4 -37 -10 -40Z"), "#F1E6DA") + forma(g("M-9 -72C-10 -84 -5 -89 0 -89C5 -89 10 -84 9 -72Z"), "#C79A4B") + linea(g("M-5 -78L-6 -84M0 -79L0 -86M5 -78L6 -84"), "#8A6424", n(1 * e)) + circ(x, y - 69 * e, 7.4 * e, "#4A2C20") + forma(g("M-5 -69C-5 -73 -2 -74 0 -74.5C2 -74 5 -73 5 -69C5 -64 3 -61 0 -61C-3 -61 -5 -64 -5 -69Z"), p);
    s += escarapela(x - 5 * e, y - 52 * e, 4 * e);
  }
  /* paraguas */
  const X = x + 13 * e, Y = y - 74 * e, W = 46 * e, H = 34 * e;
  let pg = linea(`M${n(X)} ${n(Y - H)}V${n(y - 40 * e)}`, "#3A2A1E", n(2.2 * e)) + forma(`M${n(X - W)} ${n(Y)}C${n(X - W * 0.92)} ${n(Y - H * 0.72)} ${n(X - W * 0.4)} ${n(Y - H)} ${n(X)} ${n(Y - H)}C${n(X + W * 0.4)} ${n(Y - H)} ${n(X + W * 0.92)} ${n(Y - H * 0.72)} ${n(X + W)} ${n(Y)}Q${n(X + W * 0.79)} ${n(Y - H * 0.24)} ${n(X + W * 0.58)} ${n(Y)}Q${n(X + W * 0.29)} ${n(Y - H * 0.28)} ${n(X)} ${n(Y)}Q${n(X - W * 0.29)} ${n(Y - H * 0.28)} ${n(X - W * 0.58)} ${n(Y)}Q${n(X - W * 0.79)} ${n(Y - H * 0.24)} ${n(X - W)} ${n(Y)}Z`, tela);
  pg += forma(`M${n(X)} ${n(Y - H)}C${n(X - W * 0.3)} ${n(Y - H * 0.86)} ${n(X - W * 0.52)} ${n(Y - H * 0.5)} ${n(X - W * 0.58)} ${n(Y)}Q${n(X - W * 0.29)} ${n(Y - H * 0.28)} ${n(X)} ${n(Y)}Z`, claro, ' fill-opacity=".38"') + linea(`M${n(X - W * 0.9)} ${n(Y - H * 0.3)}C${n(X - W * 0.75)} ${n(Y - H * 0.75)} ${n(X - W * 0.35)} ${n(Y - H * 0.98)} ${n(X)} ${n(Y - H)}C${n(X + W * 0.35)} ${n(Y - H * 0.98)} ${n(X + W * 0.6)} ${n(Y - H * 0.85)} ${n(X + W * 0.75)} ${n(Y - H * 0.6)}M${n(X)} ${n(Y - H)}V${n(Y - H * 1.16)}`, "#EAF4FB", n(1.5 * e), ' stroke-opacity=".75"');
  return s + (gira ? `<g transform="rotate(${gira} ${n(X)} ${n(y - 40 * e)})">${pg}</g>` : pg);
}
/* Escarapela: celeste, blanco y celeste. */
const CELESTE = "#6CACE4";
function escarapela(x, y, r, cintas = false) {
  let s = "";
  if (cintas) s += forma(`M${n(x - r * 0.62)} ${n(y + r * 0.5)}L${n(x - r * 0.95)} ${n(y + r * 2.5)}L${n(x - r * 0.42)} ${n(y + r * 2.15)}L${n(x - r * 0.05)} ${n(y + r * 2.6)}L${n(x + r * 0.05)} ${n(y + r * 0.6)}Z`, "#4E92CF") + forma(`M${n(x + r * 0.62)} ${n(y + r * 0.5)}L${n(x + r * 0.95)} ${n(y + r * 2.5)}L${n(x + r * 0.42)} ${n(y + r * 2.15)}L${n(x + r * 0.05)} ${n(y + r * 2.6)}L${n(x - r * 0.05)} ${n(y + r * 0.6)}Z`, "#F4F8FC");
  if (r > 8) { let d = ""; for (let i = 0; i < 28; i++) { const a = (i * Math.PI) / 14, q = i % 2 ? r * 1.04 : r * 0.95; d += (i ? "L" : "M") + n(x + q * Math.cos(a)) + " " + n(y + q * Math.sin(a)); } s += forma(d + "Z", CELESTE) + linea(Array.from({ length: 14 }, (_, i) => { const a = (i * Math.PI) / 7; return `M${n(x + r * 0.7 * Math.cos(a))} ${n(y + r * 0.7 * Math.sin(a))}L${n(x + r * 0.94 * Math.cos(a))} ${n(y + r * 0.94 * Math.sin(a))}`; }).join(""), "#3F84C2", n(r * 0.05)); }
  else s += circ(x, y, r, CELESTE);
  return s + circ(x, y, r * 0.67, C.blanco) + circ(x, y, r * 0.34, CELESTE) + (r > 8 ? circ(x - r * 0.1, y - r * 0.1, r * 0.1, C.blanco, ' fill-opacity=".7"') : "");
}
/* Gota con su molécula de agua (ángulo de enlace de 104,5°). */
function gotaAgua(x, y, r, giro, k) {
  const a = (52.25 * Math.PI) / 180, l = r * 0.62;
  return `<g class="chispa chispa--${k % 4}">` + forma(`M${n(x)} ${n(y - r * 2)}C${n(x + r * 0.5)} ${n(y - r * 1.1)} ${n(x + r)} ${n(y - r * 0.6)} ${n(x + r)} ${n(y + r * 0.1)}A${n(r)} ${n(r)} 0 0 1 ${n(x - r)} ${n(y + r * 0.1)}C${n(x - r)} ${n(y - r * 0.6)} ${n(x - r * 0.5)} ${n(y - r * 1.1)} ${n(x)} ${n(y - r * 2)}Z`, "#D6ECFA", ' fill-opacity=".34"') + linea(`M${n(x - r * 0.66)} ${n(y + r * 0.2)}A${n(r * 0.7)} ${n(r * 0.7)} 0 0 0 ${n(x - r * 0.2)} ${n(y + r * 0.74)}`, C.blanco, n(r * 0.12), ' stroke-opacity=".8"') +
    `<g transform="rotate(${giro} ${n(x)} ${n(y)})">` + linea(`M${n(x - l * Math.sin(a))} ${n(y + l * Math.cos(a) - r * 0.1)}L${n(x)} ${n(y - r * 0.1)}L${n(x + l * Math.sin(a))} ${n(y + l * Math.cos(a) - r * 0.1)}`, C.blanco, n(r * 0.14)) + circ(x, y - r * 0.1, r * 0.27, "#FFD98A") + circ(x - l * Math.sin(a), y + l * Math.cos(a) - r * 0.1, r * 0.18, C.blanco) + circ(x + l * Math.sin(a), y + l * Math.cos(a) - r * 0.1, r * 0.18, C.blanco) + "</g></g>";
}
function mayoEscena() {
  const r = azar(25), piso = 366;
  let s = `<defs><radialGradient id="my-sol"><stop offset="0" stop-color="#FFF8E2"/><stop offset=".3" stop-color="#FFE9B0" stop-opacity=".8"/><stop offset="1" stop-color="#F6D58C" stop-opacity="0"/></radialGradient>
<radialGradient id="my-rayo" gradientUnits="userSpaceOnUse" cx="206" cy="40" r="430"><stop offset="0" stop-color="#FFF1C9" stop-opacity=".5"/><stop offset="1" stop-color="#FFF1C9" stop-opacity="0"/></radialGradient>
<linearGradient id="my-piso" x2="0" y2="1"><stop offset="0" stop-color="#8FA9B8"/><stop offset=".45" stop-color="#4E6C81"/><stop offset="1" stop-color="#1E3547"/></linearGradient>
<g id="my-cabildo" transform="translate(330 ${piso}) scale(.89)">${cabildo()}</g></defs>`;
  /* nubes de tormenta y el sol que se abre paso */
  const banco = (y, amp, q, w, c) => { let d = ""; for (let i = 0; i < q; i++) d += punto(-760 + (1520 * i) / q + (r() - 0.5) * 60, y + (r() - 0.5) * amp); return linea(d, c, w); };
  s += banco(-84, 46, 26, 120, "#1D3246");
  s += circ(206, 40, 300, "url(#my-sol)", ' class="aura"');
  for (const [a, b] of [[-0.98, 0.1], [-0.62, 0.075], [-0.3, 0.11], [0.06, 0.08], [0.42, 0.12], [0.8, 0.09]]) s += forma(`M206 40L${n(206 + 520 * Math.sin(a - b))} ${n(40 + 520 * Math.cos(a - b))}L${n(206 + 520 * Math.sin(a + b))} ${n(40 + 520 * Math.cos(a + b))}Z`, "url(#my-rayo)", ' class="chispa"');
  s += circ(206, 40, 50, "#FFE7A6") + circ(206, 40, 43, "#FFF6DC");
  const nube = (x, y, e, c, l) => { const q = [[-96, 6, 44], [-58, -12, 62], [-10, -22, 78], [44, -10, 66], [90, 6, 46], [20, 10, 58], [-34, 10, 56]]; return linea(q.map(([a, b]) => punto(x + a * e, y + (b - 7) * e)).join(""), l, n(56 * e)) + linea(q.map(([a, b]) => punto(x + a * e, y + b * e)).join(""), c, n(56 * e)) + linea(`M${n(x - 100 * e)} ${n(y + 22 * e)}H${n(x + 94 * e)}`, c, n(30 * e)); };
  s += nube(-420, -72, 1.25, "#2B455B", "#3D5B73") + nube(-660, -36, 0.9, "#30506A", "#456883") + nube(560, -40, 1.3, "#3B5A72", "#6F90A6") + nube(-40, -46, 1.05, "#46677F", "#F3DDAE") + nube(150, 74, 0.72, "#6E8DA1", "#FFF0CB") + nube(666, 40, 0.8, "#5A7B92", "#9DB9C9");
  /* caserío bajo */
  let cs = "";
  const casa = (x, a, h, f) => { cs += `<rect x="${x}" y="${piso - 4 - h}" width="${a}" height="${h + 6}" fill="${f}"/>` + forma(`M${x - 4} ${piso - 4 - h}l6 -9h${a - 4}l6 9z`, "#7C5548"); for (let i = 14; i < a - 12; i += 30) cs += forma(`M${x + i} ${piso}v${-h * 0.55}h12v${h * 0.55}z`, "#3E5567"); };
  let k = 0; for (let x = -1990; x < 110; k++) { const a = [118, 86, 140, 98][k % 4]; casa(x, a, [44, 56, 38, 50][k % 4], ["#9DB0BC", "#B4C2C9", "#8CA2B0"][k % 3]); x += a; }
  for (let x = 560; x < 2600; k++) { const a = [96, 130, 88][k % 3]; casa(x, a, [48, 40, 58][k % 3], ["#93A8B5", "#AEBDC6", "#87A0AF"][k % 3]); x += a; }
  s += cs + `<rect x="-2000" y="${piso - 90}" width="4640" height="92" fill="#8FB0C4" fill-opacity=".28"/>`;
  s += '<use href="#my-cabildo"/>';
  /* plaza mojada y reflejo */
  s += `<rect x="-2000" y="${piso}" width="4640" height="104" fill="url(#my-piso)"/><clipPath id="my-c"><rect x="60" y="${piso}" width="540" height="100"/></clipPath><g clip-path="url(#my-c)" opacity=".34"><use href="#my-cabildo" transform="matrix(1 0 0 -.62 0 ${n(piso * 1.62)})"/></g>`;
  let jt = ""; for (let i = 1; i < 5; i++) { const y = piso + 3 + i * i * 4.2; jt += `M-2000 ${n(y)}H2640`; } for (let x = -1000; x < 1700; x += 62) jt += `M${n(330 + (x - 330) * 0.86)} ${piso}L${n(330 + (x - 330) * 1.5)} 470`;
  s += linea(jt, "#C7DCE8", 1, ' stroke-opacity=".2"');
  let ch = ""; for (let i = 0; i < 34; i++) { const x = -710 + r() * 1410, y = piso + 8 + r() * 62, q = 5 + (y - piso) * 0.22; ch += `M${n(x - q)} ${n(y)}a${n(q)} ${n(q * 0.24)} 0 1 0 ${n(2 * q)} 0a${n(q)} ${n(q * 0.24)} 0 1 0 ${n(-2 * q)} 0`; }
  s += linea(ch, "#E3F1F9", 1.1, ' stroke-opacity=".6"');
  /* vecinos: [x, y, escala, tipo, ropa, paraguas, claro, giro] */
  const Z = "#22313F", N = "#2C3E50";
  [[-566, 384, 0.5, "galera", N, "#334A5E", "#7E9BB0"], [-536, 385, 0.48, "dama", "#7A3B52", "#5A2F63", "#C99AD0"], [-262, 388, 0.56, "dama", "#3F6E62", "#22544A", "#8CC9B2", -4], [-226, 389, 0.58, "galera", "#4A3A32", "#6E2F3A", "#D8959C"], [-20, 392, 0.66, "galera", N, "#2B4257", "#86A6BC", 4],
    [232, 388, 0.52, "dama", "#5B4A86", "#3463BC", "#8AABE7", 5], [430, 389, 0.54, "galera", "#5A4334", "#7A4A00", "#F6C25B", -5],
    [40, 424, 1.02, "dama", "#8E3350", "#A3344A", "#F2A6AE", -5], [122, 430, 1.1, "galera", "#23405E", Z, "#6F8DA6", 3], [534, 428, 1.08, "galera", "#3E3029", "#0C5E48", "#7FD0B2", -4], [618, 424, 1.02, "dama", "#355C8F", "#6A2B7A", "#D9A3E2", 5], [-150, 428, 0.94, "dama", "#A87432", "#22405C", "#7FA6C6", 3],
  ].forEach((v) => { s += vecino(...v); });
  /* lluvia */
  const ll = ["", "", ""]; for (let i = 0; i < 150; i++) { const x = -715 + r() * 1440, y = -110 + r() * 520, l = 12 + r() * 16; ll[i % 3] += `M${n(x)} ${n(y)}l${n(-l * 0.24)} ${n(l)}`; }
  s += ll.map((d, i) => linea(d, "#E8F4FB", 1.2, ` stroke-opacity=".42" class="lluvia lluvia--${i}"`)).join("");
  [[-86, 62, 17, 14, 0], [40, 128, 14, -20, 1], [-24, 214, 12, 32, 2], [600, 128, 16, -12, 3], [496, 26, 13, 24, 1], [646, 232, 12, 8, 2]].forEach((g) => { s += gotaAgua(...g); });
  guardar("mayo-escena", svg(640, 440, s, ' class="escena"'));
}

/* ── 9 DE JULIO ─────────────────────────────────────────────── */
/* Sol de Mayo: 32 rayos, 16 rectos y 16 flamígeros, alternados, y rostro. */
function solDeMayo(x, y, R, oro = "#FFB81C", borde = "#85571B") {
  const q = R * 0.4; let s = "";
  for (let i = 0; i < 32; i++) {
    const g = (i * 360) / 32, b = q * 0.15;
    const d = i % 2 === 0 ? `M${n(-b)} ${n(-q * 0.96)}L0 ${n(-R)}L${n(b)} ${n(-q * 0.96)}Z` : `M${n(-b)} ${n(-q * 0.96)}C${n(-b * 2.6)} ${n(-R * 0.6)} ${n(b * 1.2)} ${n(-R * 0.7)} ${n(-b * 0.4)} ${n(-R * 0.96)}C${n(b * 2.8)} ${n(-R * 0.74)} ${n(-b * 0.2)} ${n(-R * 0.6)} ${n(b)} ${n(-q * 0.96)}Z`;
    s += `<path d="${d}" fill="${oro}" stroke="${borde}" stroke-width="${n(Math.max(0.15, R * 0.012))}" transform="translate(${n(x)} ${n(y)}) rotate(${g})"/>`;
  }
  const m = (v) => (v * q).toFixed(2);
  return s + `<g transform="translate(${n(x)} ${n(y)})"><circle r="${m(1)}" fill="${oro}" stroke="${borde}" stroke-width="${m(0.07)}"/><path d="M${m(-0.62)} ${m(-0.32)}Q${m(-0.36)} ${m(-0.54)} ${m(-0.1)} ${m(-0.3)}L${m(-0.12)} ${m(0.2)}Q0 ${m(0.32)} ${m(0.12)} ${m(0.2)}L${m(0.1)} ${m(-0.3)}Q${m(0.36)} ${m(-0.54)} ${m(0.62)} ${m(-0.32)}M${m(-0.55)} ${m(-0.1)}Q${m(-0.36)} ${m(-0.26)} ${m(-0.18)} ${m(-0.1)}Q${m(-0.36)} ${m(0.02)} ${m(-0.55)} ${m(-0.1)}M${m(0.55)} ${m(-0.1)}Q${m(0.36)} ${m(-0.26)} ${m(0.18)} ${m(-0.1)}Q${m(0.36)} ${m(0.02)} ${m(0.55)} ${m(-0.1)}M${m(-0.3)} ${m(0.52)}Q0 ${m(0.66)} ${m(0.3)} ${m(0.52)}" fill="none" stroke="${borde}" stroke-width="${m(0.09)}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}
/* Bandera de ceremonia, 5 × 8, flameando apenas: el sol no se deforma. */
function bandera(x, y, W) {
  const H = (W * 5) / 8, f = (u, v) => [x + W * u, y + H * v + H * 0.045 * u * Math.sin(u * 8.2)];
  const tira = (a, b, c) => { let d = "", e = ""; for (let i = 0; i <= 24; i++) { d += (i ? "L" : "M") + f(i / 24, a).map(n).join(" "); e += "L" + f(1 - i / 24, b).map(n).join(" "); } return forma(d + e + "Z", c); };
  const pl = (a, b, c, o) => { let d = "", e = ""; for (let i = 0; i <= 5; i++) { d += (i ? "L" : "M") + f(a + ((b - a) * i) / 5, 0).map(n).join(" "); e += "L" + f(b - ((b - a) * i) / 5, 1).map(n).join(" "); } return forma(d + e + "Z", c, ` fill-opacity="${o}"`); };
  const [sx, sy] = f(0.5, 0.5);
  return tira(0, 1 / 3, CELESTE) + tira(1 / 3, 2 / 3, C.blanco) + tira(2 / 3, 1, CELESTE) + pl(0.14, 0.3, "#0B2964", 0.09) + pl(0.68, 0.84, "#0B2964", 0.11) + pl(0.86, 0.96, "#fff", 0.2) + solDeMayo(sx, sy, (H * 5) / 36);
}
/* Casa Histórica de Tucumán. Origen: eje de la puerta, a nivel de la vereda. */
function casaTucuman() {
  const w = "#FFF9EC", m = "#EFE3CF", s1 = "#D8C9B4", s2 = "#A89A8C", az = "#1F5A8C", az2 = "#17466F", az3 = "#3F7FB2", os = "#22303C";
  const rect = (x, y, a, h, f, o = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(a)}" height="${n(h)}" fill="${f}"${o}/>`;
  let s = "";
  /* muros laterales con tejas */
  for (const k of [-1, 1]) {
    const x0 = k < 0 ? -360 : 122, a = k < 0 ? 240 : 2200;
    s += rect(x0, -196, a, 196, k < 0 ? w : m) + rect(x0, -196, a, 6, s1) + rect(x0, -186, a, 9, w) + rect(x0, -177, a, 4, s1) + rect(x0, -26, a, 26, k < 0 ? m : s1);
    s += rect(x0 - 4, -203, a + 8, 8, "#5B2F22"); let tj = "", tl = ""; for (let i = 0; i < (k < 0 ? 26 : 44); i++) { const x = x0 + i * 9.6; tj += `M${n(x)} -196a4.8 6 0 0 1 9.6 0z`; tl += `M${n(x + 1.4)} -199.5a3.6 4 0 0 1 5 -1.4`; }
    s += forma(tj, "#A4512F") + linea(tl, "#E09A6C", 1.2);
  }
  /* cuerpo alto */
  s += rect(-126, -240, 252, 240, w) + rect(66, -240, 60, 240, m) + rect(-126, -26, 252, 26, m) + rect(-131, -246, 262, 7, w) + rect(-131, -239, 262, 4, s1) + rect(-126, -178, 252, 3, s1, ' fill-opacity=".7"');
  /* portada: cornisa escalonada */
  const p = "M-72 0V-250H-80V-258H-64V-268C-52 -268 -48 -276 -40 -282H40C48 -276 52 -268 64 -268V-258H80V-250H72V0Z";
  s += forma("M-66 0V-250H88V-244H80V0Z", s1) + forma(p, w) + linea("M-80 -250H80M-64 -260C-50 -262 -46 -270 -38 -275H38C46 -270 50 -262 64 -260", s1, 3) + linea("M-41 -282H41", "#fff", 3);
  s += rect(-72, -40, 30, 40, m) + rect(42, -40, 30, 40, m) + rect(-74, -44, 34, 5, w) + rect(40, -44, 34, 5, w) + linea("M-74 -39H-40M40 -39H74", s2, 1.4);
  /* columnas salomónicas */
  for (const k of [-1, 1]) {
    const x = k * 57;
    s += rect(x - 12, -212, 24, 8, w) + linea(`M${x - 12} -204h24M${x - 14} -213h28`, s2, 1.4) + rect(x - 9, -204, 18, 160, s1);
    for (let i = 0; i < 12; i++) { const y = -197 + i * 13; s += `<ellipse cx="${x}" cy="${n(y)}" rx="11.4" ry="6.6" fill="${w}" stroke="${s2}" stroke-width="1" transform="rotate(${-20 * k} ${x} ${n(y)})"/>` + linea(`M${n(x + 2)} ${n(y + 4.4)}q6 -1 8 -5`, s1, 2.4); }
    s += rect(x - 13, -226, 26, 13, m) + rect(x - 15, -230, 30, 5, w);
  }
  /* arco sobre el escudo */
  s += linea("M-42 -226H-30C-24 -226 -24 -244 0 -244C24 -244 24 -226 30 -226H42", s1, 7) + linea("M-42 -228H-30C-25 -228 -25 -247 0 -247C25 -247 25 -228 30 -228H42", "#fff", 3);
  s += `<ellipse cx="0" cy="-207" rx="13" ry="17" fill="#4B3A2C"/><ellipse cx="0" cy="-207" rx="8.6" ry="12" fill="#7A6149"/>` + linea("M-8.6 -207H8.6M0 -214V-200M-4 -203L0 -207L4 -203", "#3A2C20", 1.4) + linea("M-13 -199C-16 -190 -8 -186 0 -186C8 -186 16 -190 13 -199M-6 -224L0 -229L6 -224", "#4B3A2C", 2.6);
  /* puerta azul de dos hojas */
  s += forma("M-42 0V-160C-30 -176 30 -176 42 -160V0Z", s1) + forma("M-37 0V-157C-26 -170 26 -170 37 -157V0Z", az2) + forma("M-34 0V-154C-24 -166 -8 -167 -1 -167V0ZM34 0V-154C24 -166 8 -167 1 -167V0Z", az);
  for (const k of [-1, 1]) for (const [y, h] of [[-148, 26], [-114, 34], [-72, 34], [-30, 24]]) s += rect(k < 0 ? -29 : 6, y, 23, h, az2) + rect(k < 0 ? -27 : 8, y + 2, 19, h - 4, az3) + rect(k < 0 ? -24 : 11, y + 5, 13, h - 10, az);
  s += linea("M0 -167V0", "#0E3150", 2) + circ(-5, -84, 2.2, "#D9B25A") + circ(5, -84, 2.2, "#D9B25A");
  /* ventanas con reja */
  for (const x of [-99, 99]) {
    s += forma(`M${x - 26} -136C${x - 22} -148 ${x + 22} -148 ${x + 26} -136L${x + 29} -130H${x - 29}Z`, w) + linea(`M${x - 28} -131C${x - 20} -145 ${x + 20} -145 ${x + 28} -131`, s1, 3) + rect(x - 24, -130, 48, 84, s1) + rect(x - 20, -126, 40, 78, az2) + rect(x - 17, -123, 15, 72, az) + rect(x + 2, -123, 15, 72, az);
    s += linea([-16, -10.6, -5.3, 0, 5.3, 10.6, 16].map((d) => `M${n(x + d)} -130V-46`).join("") + `M${x - 21} -112H${x + 21}M${x - 21} -88H${x + 21}M${x - 21} -64H${x + 21}`, os, 1.7) + rect(x - 28, -46, 56, 6, w) + rect(x - 28, -40, 56, 3, s2);
  }
  s += rect(-48, -4, 96, 6, "#B7A48E");
  return s;
}
/* Caña de azúcar: tallo con nudos, hojas arqueadas y penacho. */
function canas(x0, x1, y, alto, paso, sem, tonos, nudos = true) {
  const r = azar(sem); let a = "", b = "", c = "", d = "", pn = "";
  for (let x = x0; x < x1; x += paso * (0.6 + r() * 0.8)) {
    const h = alto * (0.78 + r() * 0.34), i = (r() - 0.5) * h * 0.14, xt = x + i, yt = y - h;
    a += `M${n(x)} ${n(y)}L${n(xt)} ${n(yt)}`;
    if (nudos) for (let k = 1; k < 5; k++) b += `M${n(x + (i * k) / 6 - 2)} ${n(y - (h * k) / 6)}h4`;
    for (let k = 0; k < 4; k++) { const t = 0.5 + k * 0.14, sg = (k + (r() < 0.5 ? 1 : 0)) % 2 ? 1 : -1, l = h * (0.26 + r() * 0.16), px = x + i * t, py = y - h * t, p = `M${n(px)} ${n(py)}q${n(sg * l * 0.45)} ${n(-l * 0.72)} ${n(sg * l)} ${n(-l * 0.05)}`; if (r() < 0.5) c += p; else d += p; }
    if (r() < 0.55) for (let k = 0; k < 6; k++) pn += `M${n(xt)} ${n(yt + 4)}q${n((k - 2.5) * 1.4)} ${n(-h * 0.1)} ${n((k - 2.5) * 3 + h * 0.03)} ${n(-h * 0.17 + Math.abs(k - 2.5) * 2)}`;
  }
  const e = alto / 100;
  return linea(d, tonos[0], n(2.6 * e)) + linea(a, tonos[1], n(4.4 * e)) + (nudos ? linea(b, tonos[3], n(1.3 * e)) : "") + linea(c, tonos[2], n(2.6 * e)) + linea(pn, "#F3DCC0", n(1.7 * e), ' stroke-opacity=".85"');
}
/* Carreta de ruedas altas, cargada de caña. */
function carreta(x, y, e) {
  const m = "#6B3F22", l = "#A56A38", o = "#3F2412";
  const rueda = (cx, R) => { let d = ""; for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 + 0.2; d += `M${n(cx + 5 * Math.cos(a))} ${n(-R + 5 * Math.sin(a))}L${n(cx + (R - 3) * Math.cos(a))} ${n(-R + (R - 3) * Math.sin(a))}`; } return linea(d, l, 3) + `<circle cx="${cx}" cy="${-R}" r="${R - 3}" fill="none" stroke="${m}" stroke-width="6"/><circle cx="${cx}" cy="${-R}" r="${R}" fill="none" stroke="${o}" stroke-width="1.6"/>` + circ(cx, -R, 6.5, m) + circ(cx, -R, 2.6, o); };
  let cana = "", hj = ""; const r = azar(17);
  for (let i = 0; i < 26; i++) { const yy = -52 - (i % 7) * 5 - r() * 3, x0 = -62 + r() * 14, x1 = 56 + r() * 18; cana += `M${n(x0)} ${n(yy)}L${n(x1)} ${n(yy - 3 + r() * 5)}`; hj += `M${n(x1)} ${n(yy)}q${n(12 + r() * 12)} ${n(-14 - r() * 8)} ${n(26 + r() * 14)} ${n(2 + r() * 14)}`; }
  return `<g transform="translate(${x} ${y}) scale(${e})"><ellipse cx="4" cy="0" rx="86" ry="7" fill="#2A2012" fill-opacity=".45"/>` + linea("M50 -40L138 -14", o, 5) + linea(hj, "#7FA046", 3) + linea(cana, "#C9A24E", 5) + linea(cana.replace(/M/g, "M"), "#8E6A2A", 0.8) +
    linea("M-66 -44V-96M-22 -44V-98M22 -44V-98M64 -44V-96M-70 -70H68", m, 3.4) + forma("M-76 -50H72V-40H-76Z", l) + forma("M-76 -42H72V-38H-76Z", o) + rueda(-4, 36) + "</g>";
}
function naranjo(x, y, e, sem) {
  const r = azar(sem); let s = forma(`M${n(x - 7 * e)} ${n(y)}C${n(x - 4 * e)} ${n(y - 40 * e)} ${n(x - 6 * e)} ${n(y - 60 * e)} ${n(x - 16 * e)} ${n(y - 86 * e)}H${n(x + 16 * e)}C${n(x + 6 * e)} ${n(y - 60 * e)} ${n(x + 4 * e)} ${n(y - 40 * e)} ${n(x + 7 * e)} ${n(y)}Z`, "#4B3524");
  const capa = (q, R, dx, dy) => { let d = ""; for (let i = 0; i < q; i++) { const a = r() * 6.283, m = Math.sqrt(r()) * R; d += punto(x + (dx + m * Math.cos(a) * 1.12) * e, y + (-128 + dy + m * 0.86 * Math.sin(a)) * e); } return d; };
  s += linea(capa(60, 52, 3, 6), "#0F4A2C", n(24 * e)) + linea(capa(70, 50, -2, -2), "#1F6B3A", n(17 * e)) + linea(capa(46, 46, -10, -12), "#4E9A4C", n(10 * e));
  const fr = capa(24, 52, 0, 2);
  return s + linea(fr, "#D9661A", n(12 * e)) + linea(fr.replace(/M(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => `M${n(a - 1.6 * e)} ${n(b - 1.8 * e)}`), "#FFB04A", n(6 * e));
}
function julioEscena() {
  const r = azar(9), v = 372;
  let s = `<defs><radialGradient id="jl-sol"><stop offset="0" stop-color="#FFF4E4" stop-opacity=".95"/><stop offset=".4" stop-color="#F6DDEB" stop-opacity=".5"/><stop offset="1" stop-color="#B9C8F2" stop-opacity="0"/></radialGradient>
<linearGradient id="jl-m1" x2="0" y2="1"><stop offset="0" stop-color="#4C6FB4"/><stop offset="1" stop-color="#B9B4D8"/></linearGradient><linearGradient id="jl-m2" x2="0" y2="1"><stop offset="0" stop-color="#2F5A8E"/><stop offset="1" stop-color="#6E9AA6"/></linearGradient></defs>`;
  s += circ(-120, 300, 320, "url(#jl-sol)", ' class="aura"');
  /* cerros nevados */
  const cres = [[-2000, 300], [-1500, 220], [-1100, 260], [-880, 190], [-719, 262], [-612, 226], [-530, 254], [-440, 212], [-356, 246], [-276, 198], [-212, 222], [-128, 128], [-60, 174], [10, 126], [80, 178], [170, 140], [260, 190], [400, 150], [540, 190], [620, 132], [720, 180], [900, 130], [1200, 210], [1600, 160], [2640, 280]];
  s += forma("M" + cres.map((p) => p.join(" ")).join("L") + "L2640 400H-2000Z", "url(#jl-m1)");
  let nv = "", sm = "";
  for (let i = 1; i < cres.length - 1; i++) { const [x, y] = cres[i], [xa, ya] = cres[i - 1], [xb, yb] = cres[i + 1]; if (y > ya || y > yb) continue; const t = 0.46, ax = x + (xa - x) * t, ay = y + (ya - y) * t, bx = x + (xb - x) * t, by = y + (yb - y) * t, w = bx - ax; nv += `M${x} ${y}L${n(ax)} ${n(ay)}L${n(ax + w * 0.18)} ${n(ay - 5)}L${n(ax + w * 0.32)} ${n(ay + 12)}L${n(ax + w * 0.47)} ${n((ay + by) / 2 - 6)}L${n(ax + w * 0.62)} ${n(by + 14)}L${n(ax + w * 0.8)} ${n(by - 4)}L${n(bx)} ${n(by)}Z`; sm += `M${x} ${y}L${n(bx)} ${n(by)}L${n(ax + w * 0.8)} ${n(by - 4)}L${n(ax + w * 0.62)} ${n(by + 14)}L${n(x + w * 0.06)} ${n(y + 24)}Z`; }
  /* laderas en sombra */
  let ld = "";
  for (let i = 1; i < cres.length - 1; i++) { const [x, y] = cres[i], [xa, ya] = cres[i - 1], [xb, yb] = cres[i + 1]; if (y > ya || y > yb) continue; const an = xb - x; ld += `M${x} ${y}L${xb} ${yb}L${n(xb + an * 0.12)} 330H${n(x + an * 0.1)}L${n(x + an * 0.3)} ${n(y + 92)}L${n(x - an * 0.06)} ${n(y + 52)}Z`; }
  s += forma(ld, "#2C3F86", ' fill-opacity=".32"') ;
  s += forma(nv, "#FFF7EA") + forma(sm, "#A9B9E0", ' fill-opacity=".75"');
  s += forma("M-2000 330C-1400 262 -900 300 -719 286C-560 270 -470 244 -330 262C-200 280 -90 236 60 258C300 280 500 244 700 262C1200 300 1800 250 2640 320V400H-2000Z", "url(#jl-m2)");
  const q = azar(4); let sv = ""; for (let x = -730; x < 80; x += 6 + q() * 8) sv += punto(x, 318 + q() * 9 - 6 * Math.sin(x / 80)); s += linea(sv, "#33684F", 15) + forma("M-2000 320H700V420H-2000Z", "#4F7F45");
  /* cañaveral */
  s += canas(-740, -20, 352, 62, 9, 41, ["#4C7A32", "#8FA04A", "#7FA83E", "#5A6B22"], false);
  /* casa */
  s += `<g transform="translate(352 ${v})">${casaTucuman()}</g>`;
  s += naranjo(622, 386, 0.98, 6);
  /* vereda de baldosas hexagonales y calle */
  s += forma(`M-2000 ${v}H2640V470H-2000Z`, "#BFA98C") + forma("M-2000 366C-1200 356 -500 360 -40 372L-150 470H-2000Z", "#5E8A3E");
  let hx = ""; for (let f = 0; f < 5; f++) { const R = 9 + f * 4, y = v + 6 + [0, 10, 23, 40, 61][f]; for (let x = -160 + (f % 2) * R * 0.87; x < 760; x += R * 1.74) hx += `M${n(x)} ${n(y - R * 0.5)}l${n(R * 0.87)} ${n(R * 0.25)}v${n(R * 0.5)}l${n(-R * 0.87)} ${n(R * 0.25)}l${n(-R * 0.87)} ${n(-R * 0.25)}v${n(-R * 0.5)}z`; }
  s += linea(hx, "#8C7458", 1.2, ' stroke-opacity=".55"') + forma("M20 372L250 372L150 470H-260Z", "#5B4A6A", ' fill-opacity=".16"') + forma("M-2000 366C-1200 356 -500 360 -40 372L-150 470H-2000Z", "#5E8A3E");
  s += pasto(-740, -60, 384, 14, 8, "#8DB552", 21, 1.8) + carreta(-172, 414, 0.92);
  s += canas(-740, -300, 452, 118, 16, 52, ["#3E6A2A", "#B79A45", "#6FA03A", "#6B5320"]) + pasto(-740, -110, 446, 22, 7, "#3F6D2C", 23, 2.4);
  /* mástil y bandera */
  s += `<ellipse cx="44" cy="404" rx="30" ry="6" fill="#4B3A2C" fill-opacity=".35"/>` + forma("M22 402L28 386H60L66 402Z", "#E9DCC6") + forma("M44 386H60L66 402H44Z", "#CDBBA2") + linea("M44 388V-52", "#F4F1EA", 5) + linea("M46 388V-52", "#A8A29A", 1.6) + circ(44, -56, 5, "#E7B84A") + bandera(47, -44, 184);
  guardar("julio-escena", svg(640, 440, s, ' class="escena"'));
}

/* ── GUIRNALDAS Y CROMATOGRAMAS DE LAS CUATRO ANTERIORES ────── */
const cuerda = (paso, f, y0, c, w, o = "") => { let d = ""; for (let x = 0; x <= 480; x += 6) d += (x ? "L" : "M") + x + " " + n(comba(x, paso, f, y0)); return linea(d, c, w, o); };
const hoja = (x, y, a, l, f) => { const ux = Math.cos(a), uy = Math.sin(a), w = l * 0.24; return forma(`M${n(x)} ${n(y)}Q${n(x + ux * l * 0.5 - uy * w)} ${n(y + uy * l * 0.5 + ux * w)} ${n(x + ux * l)} ${n(y + uy * l)}Q${n(x + ux * l * 0.5 + uy * w)} ${n(y + uy * l * 0.5 - ux * w)} ${n(x)} ${n(y)}Z`, f); };
const flor = (x, y, r, f, c) => Array.from({ length: 5 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI * 2) / 5; return circ(x + r * 0.62 * Math.cos(a), y + r * 0.62 * Math.sin(a), r * 0.52, f); }).join("") + circ(x, y, r * 0.34, c);
/* Curva de un pico como recorte, para pintar guardas adentro. */
const recorte = (id, [c, a, b, h], e = 2) => { let d = ""; const x0 = c - a * 4, x1 = Math.min(1000, c + b * 4.2); for (let x = x0; x <= x1; x += 6) d += (d ? "L" : "M") + n(x) + " " + n(320 - pico(x, c, a, b, h, e)); return `<clipPath id="${id}"><path d="${d}L${n(x1)} 320L${n(x0)} 320Z"/></clipPath>`; };

function pascuasCenefa() {
  let s = PASCUA_DEFS + cuerda(160, 18, 5, "#6B8E3D", 3);
  for (let x = 6, k = 0; x < 480; x += 11, k++) { const y = comba(x, 160, 18, 5); s += hoja(x, y, k % 2 ? 0.7 : 2.3, 13, ["#4F7A33", "#7FA94A", "#A9C46A"][k % 3]); }
  [0, 160, 320, 480].forEach((x) => { s += flor(x, 9, 11, "#F08FBE", C.amb300); });
  [[34, 10, 13], [80, 22, 16], [126, 9, 13], [194, 12, 13], [240, 20, 17], [286, 11, 13], [354, 9, 14], [400, 24, 15], [446, 10, 13]].forEach(([x, l, r], i) => { const y = comba(x, 160, 18, 5); s += linea(`M${x} ${n(y)}V${n(y + l)}`, C.amb100, 1.3) + huevo(x, y + l + r * 1.42, r, HUEVITOS[(i * 2) % 5][0], HUEVITOS[(i * 2) % 5][1], "pc" + i) + forma(`M${x} ${n(y + l + 1)}l-6 -4v7zM${x} ${n(y + l + 1)}l6 -4v7z`, C.amb300); });
  guardar("pascuas-cenefa", svg(480, 96, s));
  let c = PASCUA_DEFS + cuerda(120, 7, 2, "#7FA94A", 2);
  for (let x = 5, k = 0; x < 480; x += 10, k++) c += hoja(x, comba(x, 120, 7, 2), k % 2 ? 0.8 : 2.2, 8, ["#4F7A33", "#7FA94A", "#A9C46A"][k % 3]);
  for (let i = 0; i < 12; i++) { const x = 20 + i * 40, y = comba(x, 120, 7, 2); c += i % 3 === 2 ? flor(x, y + 6, 7, "#F08FBE", C.amb300) : huevo(x, y + 11.5, 7.2, HUEVITOS[i % 4][0], HUEVITOS[i % 4][1].slice(0, 1), "pq" + i); }
  guardar("pascuas-cenefa-corta", svg(480, 30, c));
}
function pascuasTrazo(sufijo, col, det, claro) {
  let s = PASCUA_DEFS;
  PICOS.forEach((p, i) => {
    s += recorte("pt" + i, p) + `<g clip-path="url(#pt${i})">` + area(...p, col[i], 0.82);
    const [x, , , h] = p;
    for (let k = 0, y = 320 - h + 34; y < 312; k++, y += 34) {
      let d = ""; const t = (k + i) % 3;
      if (t === 0) { for (let u = x - 240; u <= x + 330; u += 12) d += (d ? "L" : "M") + u + " " + n(y + (Math.round((u - x) / 12) % 2 ? -7 : 7)); s += linea(d, det[i], 3.4); }
      if (t === 1) { for (let u = x - 240; u <= x + 330; u += 6) d += (d ? "L" : "M") + u + " " + n(y + 6 * Math.sin(u / 9)); s += linea(d, claro, 3) + linea(d.replace(/ (-?[\d.]+)/g, (_, q) => " " + n(+q + 9)), claro, 3); }
      if (t === 2) for (let u = x - 240; u <= x + 330; u += 22) s += circ(u, y, 5.2, det[i]);
    }
    s += "</g>";
  });
  s += trazoTotal(claro, 0.85);
  [[120, 0, 24, -10], [322, 3, 21, 12], [498, 1, 26, -8], [700, 4, 23, 10], [938, 2, 25, -9]].forEach(([x, i, r, g], k) => { s += huevito(i, x, 322, r, "pe" + k, g); });
  s += pasto(0, 1000, 321, 22, 9, sufijo ? "#3F5E22" : "#A9C46A", 7, 2.4);
  guardar("pascuas-trazo" + sufijo, svg(1000, 320, s));
}
function halloweenCenefa() {
  /* telaraña tensada entre anclajes */
  let w = ""; for (const x0 of [0, 160, 320]) { for (const f of [18, 30, 42]) { let d = ""; for (let x = 0; x <= 160; x += 8) d += (x ? "L" : "M") + n(x0 + x) + " " + n(comba(x, 160, f, 0)); w += d; } for (let k = 1; k < 8; k++) w += `M${n(x0 + k * 20)} 0V${n(comba(k * 20, 160, 42, 0))}`; }
  let s = HALL_DEFS + linea(w, "#F3DBF6", 1, ' stroke-opacity=".6"');
  const cal = (x, l, r, t, g = 0) => linea(`M${x} 0V${l}`, "#F3DBF6", 1.2, ' stroke-opacity=".8"') + calabaza(x, l + r * 1.35, r, t, g).replace(/<circle[^>]*hw-brillo[^>]*>|<ellipse[^>]*#0E0418[^>]*>/g, "");
  s += cal(80, 26, 23, CARA) + cal(240, 14, 18, TALLA_ANILLO) + cal(400, 24, 23, CARA) + cal(318, 34, 14, TALLA_MATRAZ);
  s += (farolito(148, 0, 24, 0.86, "#9A3FB0", "#3E0F4B", 0) + farolito(462, 0, 16, 0.8, "#1F9A73", "#06382A", 1)).replace(/<circle[^>]*hw-brillo[^>]*>/g, "") + murcielago(30, 42, 0.52, 0, C.mau300) + murcielago(200, 62, 0.46, 1, C.mau300) + murcielago(350, 24, 0.44, 2, C.mau300);
  guardar("halloween-cenefa", svg(480, 96, s));
  let c = HALL_DEFS, q = ""; for (let x0 = 0; x0 < 480; x0 += 80) for (const f of [9, 16]) { let d = ""; for (let x = 0; x <= 80; x += 8) d += (x ? "L" : "M") + n(x0 + x) + " " + n(comba(x, 80, f, 0)); q += d; }
  for (let x = 20; x < 480; x += 20) if (x % 80) q += `M${x} 0V${n(comba(x, 80, 16, 0))}`;
  c += linea(q, "#F3DBF6", 0.9, ' stroke-opacity=".6"');
  for (let i = 0; i < 6; i++) { const x = 40 + i * 80; c += i % 2 ? murcielago(x, 17, 0.4, 0, "#F3DBF6") : linea(`M${x} 0V7`, "#F3DBF6", 1) + calabaza(x, 18.5, 9.6, CARA).replace(/<circle[^>]*hw-brillo[^>]*>|<ellipse[^>]*#0E0418[^>]*>/g, ""); }
  guardar("halloween-cenefa-corta", svg(480, 30, c));
}
function halloweenTrazo(sufijo, col, linea0, negro, luna) {
  let s = HALL_DEFS;
  if (luna) s += circ(590, 96, 82, "url(#hw-luna)") + circ(566, 70, 12, "#E9B24E", ' fill-opacity=".4"') + circ(618, 104, 16, "#E9B24E", ' fill-opacity=".4"');
  PICOS.forEach((p, i) => { s += area(...p, col[i], 0.9); });
  PICOS.forEach(([c, a, b, h], i) => { const e = [38, 62, 48, 40][i], y = 320 - h * [0.34, 0.33, 0.3, 0.36][i]; s += `<g transform="translate(${c + 5} ${n(y)}) scale(${e} ${n(e * 0.86)})"><path d="${i === 2 ? TALLA_ANILLO : i === 0 ? TALLA_MATRAZ : CARA}" fill="url(#hw-fuego)" stroke="#6E2204" stroke-width=".07" stroke-linejoin="round" fill-rule="evenodd"/></g>`; });
  s += trazoTotal(linea0, 0.8);
  s += murcielago(128, 118, 0.95, 0, negro) + murcielago(296, 60, 0.7, 1, negro) + murcielago(720, 120, 0.9, 2, negro) + murcielago(884, 74, 1.1, 0, negro) + pasto(0, 1000, 321, 24, 9, negro, 5, 2.6);
  guardar("halloween-trazo" + sufijo, svg(1000, 320, s));
}
const mono = (x, y, e) => forma(`M${n(x)} ${n(y)}C${n(x - 12 * e)} ${n(y - 13 * e)} ${n(x - 24 * e)} ${n(y - 9 * e)} ${n(x - 23 * e)} ${n(y + 1 * e)}C${n(x - 22 * e)} ${n(y + 10 * e)} ${n(x - 10 * e)} ${n(y + 9 * e)} ${n(x)} ${n(y)}Z`, CELESTE) + forma(`M${n(x)} ${n(y)}C${n(x + 12 * e)} ${n(y - 13 * e)} ${n(x + 24 * e)} ${n(y - 9 * e)} ${n(x + 23 * e)} ${n(y + 1 * e)}C${n(x + 22 * e)} ${n(y + 10 * e)} ${n(x + 10 * e)} ${n(y + 9 * e)} ${n(x)} ${n(y)}Z`, "#F7FAFD") + forma(`M${n(x - 2 * e)} ${n(y + 2 * e)}L${n(x - 15 * e)} ${n(y + 30 * e)}L${n(x - 8 * e)} ${n(y + 28 * e)}L${n(x - 4 * e)} ${n(y + 34 * e)}L${n(x + 3 * e)} ${n(y + 3 * e)}Z`, "#F7FAFD") + forma(`M${n(x + 2 * e)} ${n(y + 2 * e)}L${n(x + 15 * e)} ${n(y + 30 * e)}L${n(x + 8 * e)} ${n(y + 28 * e)}L${n(x + 4 * e)} ${n(y + 34 * e)}L${n(x - 3 * e)} ${n(y + 3 * e)}Z`, CELESTE) + circ(x, y, 4.6 * e, "#4E92CF");
/* Guirnalda de tela: dos paños plegados, celeste y blanco. */
function pano(x0, paso, f, y0, alto) {
  const b = (h0, h1, c) => { let d = "", e = ""; for (let i = 0; i <= 16; i++) { const x = (paso * i) / 16, t = i / 16, k = 4 * t * (1 - t); d += (i ? "L" : "M") + n(x0 + x) + " " + n(y0 + f * k + alto * k * h0); const u = 1 - t, q = 4 * u * (1 - u); e += "L" + n(x0 + paso * u) + " " + n(y0 + f * q + alto * q * h1); } return forma(d + e + "Z", c); };
  let pl = ""; for (const h of [0.2, 0.5, 0.8]) { let d = ""; for (let i = 1; i < 16; i++) { const t = i / 16, k = 4 * t * (1 - t); d += (i > 1 ? "L" : "M") + n(x0 + paso * t) + " " + n(y0 + f * k + alto * k * h); } pl += d; }
  return b(0, 0.36, CELESTE) + b(0.36, 0.68, "#F7FAFD") + b(0.68, 1, CELESTE) + linea(pl, "#1344A5", 0.9, ' stroke-opacity=".28"');
}
function mayoCenefa() {
  let s = "";
  for (const x of [0, 160, 320]) s += pano(x, 160, 14, 4, 30);
  for (const x of [0, 160, 320, 480]) s += escarapela(x, 22, 17, true);
  guardar("mayo-cenefa", svg(480, 96, s));
  let c = ""; for (let x = 0; x < 480; x += 80) c += pano(x, 80, 6, 1, 12);
  for (let x = 0; x <= 480; x += 80) c += escarapela(x, 11, 8.4, true).replace(/fill="#F7FAFD"/g, 'fill="#fff"');
  guardar("mayo-cenefa-corta", svg(480, 30, c));
}
function mayoTrazo(sufijo, col, linea0, gota, sol) {
  let s = "";
  s += circ(500, 86, 62, sol, ' fill-opacity=".35"') + circ(500, 86, 42, sol);
  PICOS.forEach((p, i) => { s += area(...p, col[i % 2], 0.88); });
  s += trazoTotal(linea0, 0.9);
  const r = azar(19); let d = ""; for (let i = 0; i < 70; i++) { const x = r() * 1000, y = r() * 280; d += `M${n(x)} ${n(y)}l-4 17`; }
  s += linea(d, gota, 2, ' stroke-opacity=".5"');
  PICOS.forEach(([c, , , h], i) => { const t = PICOS.reduce((q, p) => q + pico(c, ...p), 0); s += escarapela(c, 318 - t + [30, 40, 36, 28][i], [19, 28, 24, 18][i], true); });
  guardar("mayo-trazo" + sufijo, svg(1000, 320, s));
}
function julioCenefa() {
  const lau = (w, paso, f, y0, l, sep) => { let s = ""; for (let x = 0, k = 0; x < w; x += sep, k++) { const y = comba(x, paso, f, y0), dir = ((x % paso) / paso < 0.5) ? 0 : Math.PI; s += hoja(x, y, dir + (dir ? -0.62 : 0.62) * (k % 2 ? 1 : -1) , l, ["#0F5A34", "#2E8049", "#5FA857"][k % 3]); } return s; };
  let s = cuerda(160, 26, 8, "#0F5A34", 2.4) + lau(480, 160, 26, 8, 19, 6.4);
  for (let x = 0; x < 480; x += 160) for (const [dx, t] of [[36, 0], [58, 1], [80, 0], [102, 1], [124, 0]]) { const y = comba(x + dx, 160, 26, 8); s += t ? circ(x + dx, y + 5, 7.6, "#E8771E") + circ(x + dx - 2, y + 2.6, 2.2, "#FFC46B") : flor(x + dx, y + 1, 7.6, C.blanco, C.amb300); }
  for (const x of [0, 160, 320, 480]) s += mono(x, 14, 1.24);
  guardar("julio-cenefa", svg(480, 96, s));
  let c = cuerda(80, 11, 3, "#0F5A34", 1.6) + lau(480, 80, 11, 3, 11, 4.4);
  for (let x = 0; x < 480; x += 80) c += flor(x + 27, comba(27, 80, 11, 3) + 1, 4.8, C.blanco, C.amb300) + flor(x + 53, comba(53, 80, 11, 3) + 1, 4.8, C.blanco, C.amb300) + circ(x + 40, comba(40, 80, 11, 3) + 4, 5, "#E8771E");
  for (let x = 0; x <= 480; x += 80) c += mono(x, 7, 0.6);
  guardar("julio-cenefa-corta", svg(480, 30, c));
}
/* En julio los picos son cerros nevados con el sol detrás. */
function julioTrazo(sufijo, col, nieve, linea0, sol) {
  let s = circ(505, 84, 78, sol, ' fill-opacity=".3"') + circ(505, 84, 52, sol), ry = "";
  for (let i = 0; i < 20; i++) { const a = (i * Math.PI) / 10; ry += `M${n(505 + 62 * Math.cos(a))} ${n(84 + 62 * Math.sin(a))}L${n(505 + (i % 2 ? 76 : 88) * Math.cos(a))} ${n(84 + (i % 2 ? 76 : 88) * Math.sin(a))}`; }
  s += linea(ry, sol, 4);
  [3, 0, 2, 1].forEach((i) => {
    const p = PICOS[i], [c, a, b, h] = p, y = 320 - h * 0.62; let z = `M${n(c - a * 1.6)} ${n(320 - h - 20)}H${n(c + b * 1.8)}`;
    const q = 8; for (let k = 0; k <= q; k++) z += `L${n(c + b * 1.8 - ((a * 1.6 + b * 1.8) * k) / q)} ${n(y + (k % 2 ? 15 : -13) + (k % 4 === 1 ? 9 : 0))}`;
    s += recorte("jt" + i, p) + `<g clip-path="url(#jt${i})">` + area(...p, col[i], 1) + `<rect x="${c}" y="0" width="400" height="320" fill="#091C41" fill-opacity=".16"/>` + forma(z + "Z", nieve) + `<path d="${z}Z" fill="#8AABE7" fill-opacity=".35" clip-path="url(#jm${i})"/><clipPath id="jm${i}"><rect x="${c}" y="0" width="400" height="320"/></clipPath></g>`;
  });
  s += pasto(0, 1000, 321, 24, 9, sufijo ? "#3F5E22" : "#A9C46A", 31, 2.6) + linea("M0 318.5H1000", linea0, 3, ' stroke-opacity=".7"');
  guardar("julio-trazo" + sufijo, svg(1000, 320, s));
}

navidadCenefa();
navidadTrazo("", [C.vir300, "#3FB48D", C.vir300, "#3FB48D"], C.blanco, C.blanco);
navidadTrazo("-tinta", [C.vir700, C.vir600, C.vir700, C.vir600], C.blanco, C.vir900, C.rojo);
navidadEscena();
anioNuevoCenefa();
anioNuevoTrazo("", [C.rojoClaro, C.amb300, C.vir300, C.cob300], [C.blanco, C.amb50, C.vir50, C.cob50]);
anioNuevoTrazo("-tinta", ["#A3202B", C.mau700, C.vir700, C.cob700], [C.rojo, C.mau500, C.vir600, C.cob500]);
anioNuevoEscena();
pascuasCenefa();
pascuasTrazo("", ["#F08FBE", C.amb300, C.vir300, C.cob300], [C.blanco, "#A3344A", C.vir700, C.blanco], C.blanco);
pascuasTrazo("-tinta", ["#A3344A", C.mau700, C.vir700, C.cob700], [C.amb100, C.mau300, C.vir300, C.cob300], C.amb50);
pascuasEscena();
halloweenCenefa();
halloweenTrazo("", ["#EE7415", "#F28A1E", "#C8581A", "#EE7415"], "#FFD08A", "#F3DBF6", true);
halloweenTrazo("-tinta", ["#A83C06", "#8E2F04", C.mau700, "#A83C06"], "#5A1D02", "#320A3A", false);
halloweenEscena();
mayoCenefa();
mayoTrazo("", ["#DCEBF8", CELESTE], C.blanco, C.blanco, "#FFE3A3");
mayoTrazo("-tinta", [C.cob700, C.cob500], C.cob900, C.cob900, "#FFF3D6");
mayoEscena();
julioCenefa();
julioTrazo("", ["#8AABE7", "#6C8FD6", "#7E9FE0", "#9DB6EA"], C.blanco, C.blanco, "#FFD98A");
julioTrazo("-tinta", [C.cob700, C.cob900, C.cob700, C.cob500], "#FFFDF6", C.cob900, "#FFF3D6");
julioEscena();
console.log("fechas-arte — listo");
