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
/* Cielo de Corrientes y Resistencia, mirando al sur, el 1 de enero a las 0:00:
   posiciones calculadas a partir de las coordenadas de cada estrella (x, y,
   magnitud). Es el mismo todos los años. La Luna nunca cruza ese sector. */
const CIELO = [[43.4,187.5,0.8],[19.4,213.6,1.25],[-5.8,200.0,1.6],[5.7,180.2,2.8],[20.3,185.3,3.6],[80.9,309.9,-0.1],[56.0,283.7,0.6],[486.5,67.1,0.45],[136.4,55.1,1.7],[115.4,-38.7,1.9],[69.1,-0.7,2.2],[69.0,-56.4,1.95],[36.9,-20.6,2.5],[-28.9,-109.2,2.2],[204.9,314.1,1.9],[149.1,337.8,2.85],[148.2,287.4,2.9],[62.8,94.5,2.75],[89.9,52.7,3.0],[45.2,76.8,3.3],[114.5,91.2,3.3],[48.5,61.8,3.4],[93.4,188.4,2.7],[86.6,196.5,3.05],[-73.5,227.7,2.2],[-65.1,177.5,2.6],[-8.1,289.5,2.3],[41.5,139.8,3.1],[-63.1,57.9,2.7],[349.0,153.3,2.8],[446.4,61.2,2.85],[321.8,63.1,3.25],[355.5,-26.0,3.35],[213.2,-56.0,3.3],[365.6,-90.3,3.3],[285.3,-51.2,3.75],[454.1,262.4,2.85],[624.3,136.3,2.4],[599.8,41.8,3.4],[554.7,-101.0,2.9],[71.7,-7.5,3.4],[144.5,9.1,3.8],[211.7,16.2,3.8],[197.2,78.2,4.05],[384.0,59.7,4.1],[-78.8,-96.6,3.6],[7.8,13.3,3.5],[43.8,-0.8,3.1]];
const CRUZ = [[43.4,187.5,0.8],[19.4,213.6,1.25],[-5.8,200.0,1.6],[5.7,180.2,2.8],[20.3,185.3,3.6]];
const VIA = [[47,164],[40,188],[-85,47],[24,201],[99,289],[13,242],[18,157],[4,35],[38,285],[-4,-49],[41,66],[18,151],[0,154],[46,129],[55,274],[-19,147],[-1,186],[1,86],[77,197],[63,177],[70,277],[-54,98],[-1,117],[32,143],[85,179],[-6,-97],[66,264],[37,241],[19,16],[48,152],[27,-80],[21,-71],[67,293],[-39,4],[29,216],[6,95],[-1,215],[-19,-23],[67,-27],[-57,2],[56,307],[59,76],[48,148],[78,300],[-17,95],[-31,-25],[111,327],[-9,-98],[2,94],[61,-24],[30,63],[26,213],[47,146],[23,-67],[15,172],[122,323],[10,193],[35,-12],[41,267],[21,-23],[30,98],[21,-18],[-43,-10],[56,-75],[37,22],[70,119],[124,307],[69,306],[21,128],[41,-54],[28,-82],[-8,-23],[9,-30],[55,309],[45,322],[87,225],[52,203],[68,306],[72,275],[17,152],[37,146],[30,39],[-9,-88],[44,37],[80,274],[12,28],[49,280],[5,249],[47,267],[27,-94],[36,142],[32,-7],[34,148],[-39,-70],[84,326],[79,229],[44,216],[98,302],[47,52],[23,247],[15,132],[9,201],[50,283],[75,151],[28,16],[59,275],[120,295],[18,-91],[20,67],[-52,-92],[-5,-97],[41,293],[50,307],[-6,-45],[-1,138],[54,-66],[63,109],[76,241],[-39,54],[39,163],[86,323],[86,213],[12,21],[21,62],[82,198],[7,194],[4,106],[26,263],[-3,173],[55,-109],[36,-7],[92,307],[3,61],[90,249],[57,208],[-4,-42],[35,-83],[47,-79],[7,21],[4,-40],[51,3],[13,-41],[52,182],[78,282],[-38,33],[23,251],[35,170],[42,243],[34,302],[28,-87],[2,-28],[-35,50],[1,177],[89,261],[36,277],[76,314],[41,241],[8,213],[54,5],[33,-79],[23,133],[43,211],[44,206],[15,152],[98,330],[31,168],[71,170],[32,-106],[71,94],[16,-105],[28,115],[107,280],[21,172],[-8,-9],[10,181],[25,-25],[58,40],[159,301],[78,276],[16,208],[35,-12],[6,-107],[19,106],[-12,-89],[34,21],[24,93],[21,99],[154,299],[16,-10],[20,110],[10,-25],[1,-11],[72,182],[3,74],[41,78],[50,106],[-2,17],[64,131],[55,270],[61,226],[71,-79],[28,209],[-7,-62],[16,-53],[27,88],[97,180],[8,112],[65,231],[73,316],[4,101],[-19,-62],[-7,-97],[-32,-93],[73,258],[74,304],[114,325],[40,98],[67,-4],[-13,168],[-20,-31],[26,87],[55,329],[-9,3],[36,66],[18,-75],[15,168],[23,62],[74,200],[23,38],[-35,105],[83,82],[20,0],[18,-17],[-24,-60],[6,116],[81,264],[2,70],[39,-48],[23,149],[-13,-76],[35,178],[30,96],[-10,172],[-17,-55],[58,68],[37,224],[-60,4],[18,262],[7,-20],[34,-26],[21,148],[21,-54],[35,84],[-8,33],[34,92],[72,175],[18,-9],[-5,-55],[41,258],[-2,3],[30,128],[68,227],[88,302],[47,-53],[54,187],[-39,8],[39,49],[51,247],[-34,-103],[91,267],[-4,154],[27,38],[6,106],[43,51],[27,147],[102,308],[78,303],[54,239],[91,285],[6,135],[44,-63],[78,279],[-5,-34],[26,140],[11,44],[-26,110],[49,74],[-16,-45],[-33,45],[17,-8],[51,130],[-13,21],[85,315],[41,68],[-31,-72],[55,61],[103,234],[51,102],[94,308],[-34,76],[86,279],[-34,-72],[67,304],[117,281],[46,103],[-21,-52],[-28,21],[42,265],[63,257],[-28,-54],[-14,-105],[69,128],[37,131],[-8,174],[56,221],[47,-19],[0,65],[60,181],[-74,9],[-12,-81],[20,61],[16,41],[-63,-21],[65,266],[61,233],[120,286],[31,69],[10,201],[0,78],[56,235],[9,127],[48,-57],[39,31],[46,309],[4,181],[22,63],[-28,140],[69,290],[106,297],[22,172],[50,202],[95,316],[42,36],[-14,-6],[44,279],[52,274],[88,329],[62,-11],[-48,-14],[15,-61],[54,100],[32,68],[130,291],[8,125],[65,222],[23,-107],[68,210],[-24,150],[-7,-107],[48,102],[12,49],[111,312],[4,46],[43,37],[25,-73],[60,102],[8,12],[20,33],[-37,-64],[-19,15],[48,308],[150,211],[35,227],[64,274],[66,262],[119,308],[45,261],[24,99],[44,232],[39,-6]];
const NOCHE = { alto: "#091C41", medio: "#0D2656", bajo: "#143571", orilla: "#06142F", acero: "#A9BFE8", aceroS: "#4F6FAF", aceroN: "#22417F", sombra: "#0A1F4A" };
/* Un estallido es una esfera de estelas. Cada una nace fina, engorda hacia
   afuera y se apaga en punta; las que vienen hacia quien mira se ven cortas y
   claras. `peso` la hace caer: con mucho, queda un sauce. */
function estallido(x, y, R, c, k, { sim = "", letra = 26, N = 110, peso = 0.12, hueco = 0.25, grosor = 1, corazon = 0, baja = 0, semilla = 1 } = {}) {
  const r = azar(semilla), G = Math.PI * (3 - Math.sqrt(5)); let cola = "", cuerpo = "", brillo = "", punta = "", brasa = "";
  const huso = (P, a, b, ancho, w) => {   /* huso que sigue la curva de caída */
    const T = [a, a + (b - a) * 0.4, a + (b - a) * ancho, b].map(P), g = [0, 0.5, 1, 0], A = [], B = [];
    T.forEach(([px, py], i) => { const [q0, q1] = [T[Math.max(0, i - 1)], T[Math.min(3, i + 1)]], dx = q1[0] - q0[0], dy = q1[1] - q0[1], d = Math.hypot(dx, dy) || 1; A.push([px - (dy / d) * w * g[i], py + (dx / d) * w * g[i]]); B.unshift([px + (dy / d) * w * g[i], py - (dx / d) * w * g[i]]); });
    return "M" + [...A, ...B.slice(1, 3)].map((q) => `${n(q[0])} ${n(q[1])}`).join("L") + "Z";
  };
  for (let i = 0; i < N; i++) {
    const z = 1 - (2 * (i + 0.5)) / N, ro = Math.sqrt(1 - z * z), t = i * G + (r() - 0.5) * 0.22, L = R * (0.84 + r() * 0.2), ux = Math.cos(t) * ro, uy = Math.sin(t) * ro;
    const P = (q) => [x + ux * L * q, y + uy * L * q + peso * R * q * q * (0.55 + 0.45 * ro)], q0 = hueco / Math.max(ro, 0.01);
    if (q0 > 0.72) continue;
    if (baja && Math.abs(P(0.6)[0] - x) < letra * 0.75 && Math.abs(P(0.6)[1] - y - baja) < letra * 0.85) continue;   /* que nada cruce el símbolo */
    const w = (R > 70 ? 2.1 : 1.25) * grosor * (0.72 + 0.5 * (z + 1) / 2), frente = z > 0.05;
    if (frente) cuerpo += huso(P, q0, 1, 0.74, w); else cola += huso(P, q0, 0.98, 0.7, w);
    if (z > 0.35) brillo += huso(P, q0 + (1 - q0) * 0.45, 0.97, 0.7, w * 0.42);
    if (i % 2 === 0) { const [bx, by] = P(1.045); punta += `M${n(bx)} ${n(by)}h.1`; }
    if (i % 3 === 0) { const [ex, ey] = P(1.1 + r() * 0.06), [fx, fy] = P(1.18 + r() * 0.1); brasa += `M${n(ex)} ${n(ey)}h.1M${n(fx)} ${n(fy + 2)}h.1`; }
  }
  let nucleo = ""; for (let i = 0; i < corazon; i++) { const t = (i / corazon) * 2 * Math.PI, q = R * hueco * 0.93; nucleo += `M${n(x + Math.cos(t) * q)} ${n(y + Math.sin(t) * q)}h.1`; }
  return `<g class="fuego fuego--${k}">` + forma(cola, c[0]) + forma(cuerpo, c[1]) + forma(brillo, c[2]) + linea(brasa, c[1], R > 70 ? 1.5 : 1.1) + linea(punta, c[2], R > 70 ? 2.6 : 1.8) + (nucleo ? linea(nucleo, c[1], 2.2) : "") +
    (sim ? `<text x="${n(x)}" y="${n(y + baja + letra * 0.35)}" text-anchor="middle" font-size="${letra}" fill="${C.blanco}" class="simbolo">${sim}</text>` : "") + "</g>";
}
/* la estela del cohete, desde la costa hasta el estallido */
const cohete = (x0, y0, x1, y1, c) => { const mx = x0 + (x1 - x0) * 0.2, my = (y0 + y1) / 2; return forma(`M${x0 - 0.4} ${y0}Q${n(mx - 0.4)} ${n(my)} ${x1 - 1.2} ${y1}h2.4Q${n(mx + 0.4)} ${n(my)} ${x0 + 0.4} ${y0}Z`, c, ' fill-opacity=".5"'); };
/* reflejo en el río: láminas horizontales que se abren hacia la orilla */
function reflejo(x, w, agua, c, k, semilla) {
  const r = azar(semilla); let a = "", b = "";
  for (let y = agua + 4, i = 0; y < 446; i++) { const u = (y - agua) / 60, L = w * (0.34 + u * 0.8) * (0.45 + r() * 0.75), h = 0.7 + u * 1.5, m = x + (r() - 0.5) * w * (0.25 + u * 0.7); const d = `M${n(m - L)} ${n(y)}Q${n(m)} ${n(y - h)} ${n(m + L)} ${n(y)}Q${n(m)} ${n(y + h)} ${n(m - L)} ${n(y)}Z`; if (i % 3 === 1) b += d; else a += d; y += 2.7 + u * 2.6; }
  return `<g class="fuego-luz fuego-luz--${k}">` + forma(a, c[1], ' fill-opacity=".8"') + forma(b, c[0], ' fill-opacity=".9"') + "</g>";
}
/* Puente General Manuel Belgrano: torres de dos patas que cierran en un
   travesaño, dos tirantes por lado, tablero apenas arqueado con sus faroles y
   accesos de columnas dobles. Dibujo propio a partir de fotografías. */
function puente(agua, x1, x2) {
  const tab = (x) => { const m = (x1 + x2) / 2, d = Math.abs(x - m); return 350 + (d < 250 ? 5 * (d / 250) ** 2 : 5 + (d - 250) * 0.012); }, cima = 262, A = NOCHE;
  let s = "", col = "", colS = "", bases = "";
  const pares = (x) => { col += `M${n(x)} ${n(tab(x) + 6)}h2.6V${agua}h-2.6zM${n(x + 8)} ${n(tab(x) + 6)}h2.6V${agua}h-2.6z`; colS += `M${n(x + 2.6)} ${n(tab(x) + 6)}h1.8V${agua}h-1.8zM${n(x + 10.6)} ${n(tab(x) + 6)}h1.8V${agua}h-1.8z`; };
  for (let x = x1 - 150; x > -1150; x -= 34) pares(x);
  for (let x = x2 + 140; x < 1250; x += 34) pares(x);
  s += forma(colS, A.sombra) + forma(col, A.aceroN);
  /* tirantes: van detrás de las patas */
  let ti = ""; for (const x of [x1, x2]) for (const [y, a] of [[cima + 7, 122], [cima + 30, 66]]) for (const k of [-1, 1]) for (const o of [0, 5]) ti += `M${n(x + k * 6 + o)} ${y}L${n(x + k * a + o)} ${n(tab(x + k * a))}`;
  s += linea(ti, A.aceroS, 1.15);
  for (const x of [x1, x2]) {
    /* pata lejana, en sombra; pata cercana, con canto iluminado */
    s += forma(`M${x + 5} ${cima}h7L${x + 21} 350H${x + 13}Z`, A.aceroN) + forma(`M${x - 11} ${cima}h9L${x - 9} 350H${x - 20}Z`, A.aceroS) + forma(`M${x - 11} ${cima}h3.4L${x - 16} 350H${x - 20}Z`, A.acero);
    s += forma(`M${x - 13} ${cima - 3}H${x + 14}V${cima + 6}H${x - 13}Z`, A.aceroS) + forma(`M${x - 13} ${cima - 3}H${x + 14}V${cima - 0.4}H${x - 13}Z`, A.acero) + forma(`M${x - 15.6} 306H${x + 16.6}V312H${x - 16.2}Z`, A.aceroN);
    /* bajo el tablero las patas se inclinan hacia la base */
    s += forma(`M${x - 34} 356h9L${x - 4} ${agua - 5}h-9ZM${x + 26} 356h9L${x + 14} ${agua - 5}h-9Z`, A.aceroN) + forma(`M${x - 20} 356h10L${x - 6} ${agua - 5}h-10ZM${x + 12} 356h8L${x + 11} ${agua - 5}h-8Z`, A.aceroS);
    s += forma(`M${x - 26} ${agua - 6}H${x + 27}V${agua + 3}H${x - 26}Z`, A.aceroN) + forma(`M${x - 26} ${agua - 6}H${x + 27}V${agua - 4}H${x - 26}Z`, A.aceroS);
    bases += `M${x - 30} ${agua + 3}H${x + 31}V${agua + 5}H${x - 30}Z`;
  }
  s += forma(bases, A.orilla);
  /* tablero: canto iluminado, viga y sombra */
  const ar = (dy) => { let d = ""; for (let x = -2000; x <= 2640; x += x > -200 && x < 860 ? 20 : 120) d += `${d ? "L" : "M"}${x} ${n(tab(x) + dy)}`; return d; }, cinta = (a, b, c) => { const v = ar(b).replace("M", "L").split("L").filter(Boolean).reverse().map((q) => "L" + q).join(""); return forma(ar(a) + v + "Z", c); };
  s += cinta(0, 7.4, A.aceroN) + cinta(0, 2.4, A.acero) + cinta(7.4, 9, A.sombra);
  /* faroles */
  let po = "", lu = ""; for (let x = -1150; x < 1250; x += 42) { if (Math.abs(x - x1) < 14 || Math.abs(x - x2) < 14) continue; po += `M${x} ${n(tab(x))}v-10`; lu += `M${x} ${n(tab(x) - 10.6)}h.1`; }
  for (const x of [x1, x2]) lu += `M${x - 6} ${cima + 11}h.1M${x + 7} ${cima + 11}h.1`;
  s += linea(po, A.aceroS, 0.9) + linea(lu, "#FFE1A3", 3);
  return s;
}
/* la luz de cada estallido sobre el puente */
function tinte(x, a, c, k, torre) {
  let d = ""; for (let i = -10; i <= 10; i++) { const u = i / 10, m = (176 + 470) / 2, q = Math.abs(x + u * a - m), y = 350 + (q < 250 ? 5 * (q / 250) ** 2 : 5); d += `${d ? "L" : "M"}${n(x + u * a)} ${n(y - 0.2)}`; }
  return `<g class="fuego-luz fuego-luz--${k}">` + linea(d, c, 2) + (torre ? forma(`M${torre - 13} 259H${torre + 14}V261H${torre - 13}ZM${torre - 11} 268h2.6L${torre - 17} 349H${torre - 20}Z`, c) : "") + "</g>";
}
/* Copa flauta en primer plano, cortada por el borde: vidrio, vino graduado
   como una probeta y las luces de los fuegos en el borde. */
function copa(x, y, giro, k, luz) {
  const V = (dx, y0, y1) => `M${x - 31 + dx} ${y - y0}`;
  let s = `<g class="copa copa--${k}"><g transform="rotate(${giro} ${x} ${y})">`;
  const vaso = `M${x - 30} ${y - 216}C${x - 37} ${y - 150} ${x - 36} ${y - 96} ${x - 4} ${y - 72}H${x + 4}C${x + 36} ${y - 96} ${x + 37} ${y - 150} ${x + 30} ${y - 216}Z`;
  const vino = `M${x - 33.4} ${y - 176}C${x - 35} ${y - 132} ${x - 32} ${y - 96} ${x - 3} ${y - 77}H${x + 3}C${x + 32} ${y - 96} ${x + 35} ${y - 132} ${x + 33.4} ${y - 176}Z`;
  s += forma(vaso, "#BFD2F6", ' fill-opacity=".2"') + forma(vino, "#F2AC2E");
  s += forma(`M${x + 8} ${y - 176}C${x + 14} ${y - 130} ${x + 12} ${y - 96} ${x - 3} ${y - 77}H${x + 3}C${x + 32} ${y - 96} ${x + 35} ${y - 132} ${x + 33.4} ${y - 176}Z`, "#C97F14");
  s += forma(`M${x - 33.4} ${y - 176}C${x - 35} ${y - 132} ${x - 32} ${y - 100} ${x - 14} ${y - 84}C${x - 24} ${y - 108} ${x - 25} ${y - 140} ${x - 22} ${y - 176}Z`, "#FFD777");
  s += `<ellipse cx="${x}" cy="${y - 176}" rx="33.4" ry="5" fill="#FFE9B5"/><ellipse cx="${x}" cy="${y - 175}" rx="28" ry="3.4" fill="#F6C25B"/>`;
  for (let i = 0; i < 5; i++) s += linea(`M${n(x + 31 - i * 1.3)} ${y - 164 + i * 14}h${i % 2 ? -7 : -12}`, "#6B3F00", 1.5, ' stroke-opacity=".7"');
  [[-6, -100, 2.2], [3, -114, 2.8], [-4, -128, 2], [6, -140, 2.6], [-9, -150, 2], [0, -161, 2.4]].forEach(([a, b, r], i) => { s += circ(x + a, y + b, r, "#FFF3D6", ` class="burbuja burbuja--${(i + k) % 3}"`); });
  s += forma(`M${x - 4} ${y - 74}H${x + 4}L${x + 2.6} ${y - 50}V${y + 40}H${x - 2.6}V${y - 50}Z`, "#8AABE7") + forma(`M${x - 4} ${y - 74}h3L${x - 1} ${y + 40}H${x - 2.6}V${y - 50}Z`, "#EAF1FF");
  s += linea(`M${x - 30} ${y - 216}C${x - 37} ${y - 150} ${x - 36} ${y - 96} ${x - 4} ${y - 72}M${x + 4} ${y - 72}C${x + 36} ${y - 96} ${x + 37} ${y - 150} ${x + 30} ${y - 216}`, "#D8E5FD", 2) + `<ellipse cx="${x}" cy="${y - 216}" rx="30" ry="4.6" fill="none" stroke="#D8E5FD" stroke-width="2"/>`;
  s += forma(`M${x - 25} ${y - 204}C${x - 30} ${y - 160} ${x - 29} ${y - 126} ${x - 20} ${y - 106}C${x - 24} ${y - 136} ${x - 24} ${y - 164} ${x - 20} ${y - 203}Z`, "#fff", ' fill-opacity=".75"') + `<g class="fuego-luz fuego-luz--${luz[1]}">` + linea(`M${x + 25} ${y - 206}C${n(x + 30)} ${y - 160} ${x + 30} ${y - 130} ${x + 24} ${y - 112}`, luz[0], 3.2) + "</g>";
  return s + "</g></g>";
}
function anioNuevoEscena() {
  const agua = 384, A = NOCHE, r = azar(5);
  const SR = ["#A3202B", "#F0616B", "#FFE3E0"], NA = ["#C97F14", "#FFC74F", "#FFF6DC"], BA = ["#0C7A58", "#5FD3A4", "#EAFFF5"], CU = ["#2A5BC0", "#7FB0FF", "#EAF3FF"], KA = ["#7C3A97", "#D88BEA", "#FCEBFF"];
  const F = [[170, 74, 118], [338, 4, 92], [520, 78, 128], [48, -46, 40], [626, 262, 40]];
  const libre = (x, y) => F.every(([a, b, R]) => Math.hypot(x - a, y - b) > R * 1.02);
  let s = "";
  /* cielo en tres tintas, con el límite grabado a líneas */
  s += `<rect x="-2000" y="250" width="4640" height="140" fill="${A.medio}"/><rect x="-2000" y="322" width="4640" height="70" fill="${A.bajo}"/>`;
  let g1 = "", g2 = ""; for (let i = 0; i < 9; i++) { g1 += `M-2000 ${n(247 - i * 5.4)}h4640v${n(3.4 - i * 0.36)}h-4640z`; g2 += `M-2000 ${n(319 - i * 4.6)}h4640v${n(2.9 - i * 0.3)}h-4640z`; }
  s += forma(g1, A.medio) + forma(g2, A.bajo);
  /* estrellas: Vía Láctea, relleno tenue y las que tienen nombre */
  let v = "", v2 = "", f = "", f2 = ""; VIA.forEach(([x, y], i) => { if (libre(x, y)) { if (i % 4) v += `M${x} ${y}h.1`; else v2 += `M${x} ${y}h.1`; } });
  const cruz = ([x, y]) => x > -40 && x < 75 && y > 165 && y < 262, texto = ([x, y]) => x > -670 && x < -190 && y > 0 && y < 262;
  for (let i = 0; i < 320; i++) { const q = [-1100 + r() * 2300, -98 + r() ** 1.25 * 400], fuerte = r() < 0.28; if (!libre(...q) || cruz(q) || (texto(q) && (fuerte || r() < 0.65))) continue; const d = `M${n(q[0])} ${n(q[1])}h.1`; if (fuerte) f2 += d; else f += d; }
  s += linea(v, "#7F9FDC", 1.2) + linea(v2, "#B9CFF8", 1.7) + linea(f, "#7E9FDD", 1.4) + linea(f2, "#C4D6FA", 2.1);
  const Z = new Set(CRUZ.map((q) => q.join()));
  CIELO.forEach(([x, y, m]) => { if (y > (m < 1 ? 344 : 312) || !libre(x, y) || Z.has([x, y, m].join())) return; const q = Math.max(1, 2.9 - m * 0.45); s += (m < 1 ? estrella(x, y, q * 2.6, q * 0.5, 4, "#FFF6DC") : "") + circ(x, y, q, m < 1 ? "#FFF6DC" : "#D8E5FD"); });
  /* la Cruz del Sur: más grande, para que se reconozca */
  s += '<g class="cruz">' + CRUZ.map(([x, y, m], i) => { const q = 4.4 - m * 0.72; return m < 2 ? estrella(x, y, q * 2.5, q * 0.6, 4, i === 2 ? "#FFD9B0" : "#FFFFFF") + circ(x, y, q * 0.8, i === 2 ? "#FFD9B0" : "#FFFFFF") : circ(x, y, q, "#FFFFFF"); }).join("") + "</g>";
  /* costa lejana, con sus luces */
  s += forma("M-2000 384V372L-1500 366L-1210 372L-980 364L-700 371L-520 365L-330 372L-150 367L60 373L230 368L420 373L560 366L640 371L700 360H716V352H730V364H752V346H766V362H790V355H806V366L960 362L1200 370L2640 364V384Z", A.orilla);
  let lc = ""; for (let x = -1100; x < 1200; x += 9 + r() * 46) lc += `M${n(x)} ${n(376 + r() * 4)}h.1`; s += linea(lc, "#F6C25B", 1.7);
  /* río */
  s += `<rect x="-2000" y="${agua}" width="4640" height="90" fill="${A.medio}"/>`;
  let on = "", os = ""; for (let y = agua + 3, i = 0; y < 450; i++, y += 3 + i * 0.32) for (let x = -1150 + r() * 60; x < 1200; x += 60 + r() * 150) { const L = 14 + r() * 44 + i * 2, h = 0.6 + i * 0.09, d = `M${n(x - L)} ${n(y)}Q${n(x)} ${n(y - h)} ${n(x + L)} ${n(y)}Q${n(x)} ${n(y + h)} ${n(x - L)} ${n(y)}Z`; if (r() < 0.6) os += d; else on += d; }
  s += forma(os, A.orilla) + forma(on, "#2A5196");
  s += reflejo(170, 60, agua, SR, 0, 11) + reflejo(338, 44, agua, NA, 1, 12) + reflejo(520, 64, agua, BA, 2, 13) + reflejo(48, 16, agua, CU, 3, 14) + reflejo(626, 20, agua, KA, 1, 15);
  /* cohetes y estallidos: peonía, sauce y crisantemo, y dos lejanos */
  s += cohete(150, 372, 170, 206, SR[1]) + cohete(548, 372, 520, 222, BA[1]) + cohete(632, 372, 626, 306, KA[1]);
  s += estallido(48, -46, 38, CU, 3, { sim: "Cu", letra: 15, N: 64, hueco: 0.34, semilla: 9 }) + estallido(626, 262, 38, KA, 1, { sim: "K", letra: 15, N: 64, hueco: 0.32, semilla: 12 });
  s += estallido(338, 4, 92, NA, 1, { sim: "Na", letra: 25, N: 104, peso: 0.62, hueco: 0.27, baja: 10, grosor: 0.86, semilla: 5 }) + estallido(170, 74, 112, SR, 0, { sim: "Sr", letra: 30, N: 132, hueco: 0.24, semilla: 3 }) + estallido(520, 78, 122, BA, 2, { sim: "Ba", letra: 31, N: 150, peso: 0.18, hueco: 0.23, semilla: 8 });
  s += puente(agua, 176, 470);
  s += tinte(150, 150, SR[1], 0, 176) + tinte(333, 40, NA[1], 1) + tinte(520, 140, BA[1], 2, 470);
  s += copa(271, 486, 8, 0, [SR[1], 0]) + copa(389, 486, -8, 1, [BA[1], 2]);
  s += `<g class="brindis">` + estrella(330, 273, 17, 3, 4, "#FFF6DC") + linea("M330 250v-8M314 257l-6 -6M346 257l6 -6", "#FFD777", 2.2) + "</g>";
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
  PICOS.forEach(([c, , , h], i) => { s += estallido(c, 320 - h * 0.82 - 4, [40, 56, 48, 36][i], [col[i], col[i], claro[i]], i, { N: [44, 60, 52, 40][i], hueco: 0.16, peso: 0.1, grosor: 1.15, semilla: i + 2 }).replace(/<g[^>]*>|<\/g>/g, ""); });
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
