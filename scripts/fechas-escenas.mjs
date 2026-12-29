#!/usr/bin/env node
/**
 * fechas-escenas — Pascuas, 25 de Mayo, 9 de Julio y Halloween.
 *
 * Uso:  node scripts/fechas-escenas.mjs      (Navidad y Año Nuevo: fechas-arte.mjs)
 *
 * Criterio de la serie
 *   · Una idea por fecha y pocas tintas planas; el volumen se dibuja con
 *     medias tintas recortadas, sin degradados ni resplandores.
 *   · Una sola fuente de luz por escena, y todas las sombras la obedecen.
 *   · Las clases .m-… marcan lo que se mueve; el movimiento está en
 *     fechas-especiales.css y, el giro del huevo, en fechas-especiales.js.
 *     Quieto, el dibujo está completo.
 *
 * Fuentes del dibujo
 *   Cabildo: once arcos por planta, según la acuarela de C. E. Pellegrini
 *   (1829) y el daguerrotipo de hacia 1852; hoy quedan cinco. Sin paraguas:
 *   son un agregado posterior. La lluvia de aquel día sí consta en actas.
 *   Casa de Tucumán: portada, según fotografías del edificio.
 */
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "assets", "img", "fechas");
const n = (x) => String(Math.round(x * 10) / 10);
const azar = (s) => { s >>>= 0; return () => ((s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0), (s >>> 8) / 16777216); };
const f = (d, c, o = "") => `<path d="${d}" fill="${c}"${o}/>`;
const l = (d, c, w, o = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${o}/>`;
const r = (x, y, a, h, c, o = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(a)}" height="${n(h)}" fill="${c}"${o}/>`;
const e = (x, y, a, b, c, o = "") => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${c}"${o}/>`;
const g = (clase, s) => `<g class="${clase}">${s}</g>`;
const guardar = (nombre, w, h, s, clase = "") => writeFileSync(join(OUT, nombre + ".svg"), `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"${clase}>${s}</svg>\n`);
const escena = (id, s) => guardar(id + "-escena", 640, 440, s, ` class="escena escena--${id}"`);

/* ── 25 DE MAYO: la nube se corre y el sol recorre los once arcos ── */
const MA = { cielo: "#BFCED3", tinta: "#1B3040", som: "#7F97A6", som2: "#566F80", luz: "#FBF0DA", reb: "#E9D7B4", teja: "#B2553A", tejaS: "#7D3B31", oro: "#E3A33F", piso: "#D9CDB6" };
const arco = (x, y0, y1, a) => `M${n(x - a)} ${n(y1)}V${n(y0 + a)}A${n(a)} ${n(a)} 0 0 1 ${n(x + a)} ${n(y0 + a)}V${n(y1)}Z`;
/* cielo de líneas grabadas: el ancho de cada línea hace la nube */
function cielo(y0, y1, paso, tono, color) {
  let d = "";
  for (let y = y0; y < y1; y += paso) {
    let a = [], b = [], on = false;
    const cierra = (x) => { if (a.length > 2) d += "M" + a.join("L") + "L" + n(x) + " " + n(y) + "L" + b.reverse().join("L") + "Z"; a = []; b = []; };
    for (let x = -1140; x <= 1110; x += 15) {
      const t = Math.max(0, Math.min(1, tono(x, y))) * paso * 0.43;
      if (t < 0.35) { if (on) cierra(x + 22); on = false; continue; }
      if (!on) a.push(n(x - 22) + " " + n(y)); on = true;
      if ((x / 15) % 2 === 0 || t < 1) { a.push(n(x) + " " + n(y - t)); b.push(n(x) + " " + n(y + t)); }
    }
    cierra(1130);
  }
  return f(d, color);
}
let silueta = "";
function cabildo(cx, G, m) {
  /* m = paso entre arcos. Once ejes por planta; el central, bajo la torre. */
  const W = m * 11.5, x0 = cx - W / 2, eje = (i) => x0 + m * (i < 5 ? i + 0.5 : i > 5 ? i + 1 : 5.75), H1 = m * 1.36, H2 = m * 1.26, yB = G - H1, yT = G - H1 - H2; let s = "";
  const A = [];
  for (let i = 0; i < 11; i++) { const x = eje(i), c = i === 5; if (c) continue; A.push([x, yB + m * 0.27, G - 2, m * (c ? 0.33 : 0.31)], [x, yT + m * (c ? 0.2 : 0.3), yB - 3, m * (c ? 0.31 : 0.29)]); }
  s += r(x0, yT, W, G - yT, MA.luz);
  /* pilastras: cara en luz y canto en sombra a la izquierda */
  let pl = "", ps = ""; for (let i = 0; i <= 11; i++) { const x = x0 + m * (i < 6 ? i : i + 0.5); if (i === 5 || i === 6) continue; for (const [a, b] of [[yT + 5, yB - 2], [yB + 7, G]]) { ps += `M${n(x - 6.4)} ${n(a)}h2.6V${n(b)}h-2.6z`; pl += `M${n(x + 3.6)} ${n(a)}h1.2V${n(b)}h-1.2z`; } }
  s += f(ps, MA.som) + f(pl, MA.reb);
  /* arcos: derrame iluminado, fondo en sombra y la mancha de sol en el muro interior */
  let der = "", fon = "", sol = "", zoc = "";
  A.forEach(([x, a, b, w], k) => {
    der += arco(x, a, b, w);
    const g = w * 0.17; fon += arco(x + g, a + g * 0.5, b, w - g);
    const q = w - g, X = x + g, bajo = k % 2 === 0 ? 0.42 : 0.36, yl = a + (b - a) * bajo;
    sol += `M${n(X - q)} ${n(b)}V${n(yl + q * 0.55)}Q${n(X - q * 0.72)} ${n(yl)} ${n(X - q * 0.1)} ${n(yl + q * 0.25)}Q${n(X + q * 0.12)} ${n(yl + q * 0.5)} ${n(X + q * 0.14)} ${n(yl + q * 0.95)}V${n(b)}Z`;
  });
  s += f(der, MA.reb) + f(fon, MA.tinta) + f(sol, MA.som);
  /* puertas del fondo */
  let pu = ""; A.forEach(([x, a, b, w], k) => { if (k % 2 === 0) pu += `M${n(x - w * 0.28)} ${n(b)}v${n(-(b - a) * 0.44)}h${n(w * 0.42)}v${n((b - a) * 0.44)}z`; }); s += f(pu, MA.tinta);
  /* balcón: losa, sombra arrojada, baranda */
  s += r(x0 - 5, yB + 1, W + 10, 11, MA.som) + f(Array.from({ length: 34 }, (_, i) => `M${n(x0 + 6 + i * (W - 12) / 33)} ${n(yB + 1)}l-3.4 9h-3.4v-9z`).join(""), MA.som2) + r(x0 - 7, yB - 3, W + 14, 4.6, MA.tinta);
  let b = `M${n(x0 - 6)} ${n(yB - m * 0.33)}H${n(x0 + W + 6)}`; for (let x = x0 - 5; x <= x0 + W + 6; x += m / 11) b += `M${n(x)} ${n(yB - m * 0.33)}V${n(yB - 2)}`; s += l(b, MA.tinta, 1.15);
  /* cornisa y sombra */
  s += r(x0 - 3, yT + 3, W + 6, 5, MA.som) + r(x0 - 7, yT - 5, W + 14, 8, MA.luz) + r(x0 - 7, yT + 1.6, W + 14, 1.6, MA.som);
  /* tejado con faldón */
  const hR = m * 0.34; s += f(`M${n(x0 - 12)} ${n(yT - 5)}L${n(x0 + 14)} ${n(yT - 5 - hR)}H${n(x0 + W - 14)}L${n(x0 + W + 12)} ${n(yT - 5)}Z`, MA.teja);
  let tj = ""; for (let i = 0; i <= 118; i++) { const u = i / 118; tj += `M${n(x0 - 12 + u * (W + 24))} ${n(yT - 5)}L${n(x0 + 14 + u * (W - 28))} ${n(yT - 5 - hR)}`; } s += l(tj, MA.tejaS, 1, ' stroke-opacity=".55"');
  /* sombra de la torre sobre el tejado, hacia la izquierda */
  const tw = m * 0.89, fw = m * 1.16;
  s += f(`M${n(cx - fw)} ${n(yT - 5)}L${n(cx - fw - m * 1.1)} ${n(yT - 5 - hR)}H${n(cx)}V${n(yT - 5)}Z`, MA.tejaS, ' fill-opacity=".72"');
  /* cuerpo central resaltado */
  s += r(cx - m * 0.72 - 9, yT + 3, 9, G - yT - 3, MA.som) + r(cx - m * 0.72, yT - 6, m * 1.44, G - yT + 6, MA.luz);
  for (const k of [-0.62, 0.62]) for (const [a, h] of [[yT + 5, H2 - 8], [yB + 8, H1 - 8]]) s += r(cx + k * m - 6, a, 12, h, MA.reb) + r(cx + k * m - 8.4, a, 2.4, h, MA.som);
  const C = [[cx, yB + m * 0.2, G - 2, m * 0.36], [cx, yT + m * 0.14, yB - 3, m * 0.34]];
  C.forEach(([x, a, bb, w]) => { const g = w * 0.18; s += f(arco(x - 3, a - 7, bb, w + 6), MA.som) + f(arco(x, a - 7, bb, w + 6), MA.luz) + f(arco(x, a, bb, w), MA.reb) + f(arco(x + g, a + g * 0.5, bb, w - g), MA.tinta); const q = w - g, X = x + g, yl = a + (bb - a) * 0.42; s += f(`M${n(X - q)} ${n(bb)}V${n(yl + q * 0.6)}Q${n(X - q * 0.7)} ${n(yl)} ${n(X)} ${n(yl + q * 0.3)}V${n(bb)}Z`, MA.som); });
  s += r(cx - m * 0.86, yB + 1, m * 1.72, 11, MA.som) + r(cx - m * 0.9, yB - 3, m * 1.8, 4.6, MA.tinta); b = `M${n(cx - m * 0.9)} ${n(yB - m * 0.33)}h${n(m * 1.8)}`; for (let x = cx - m * 0.9; x <= cx + m * 0.9; x += m / 11) b += `M${n(x)} ${n(yB - m * 0.33)}V${n(yB - 2)}`; s += l(b, MA.tinta, 1.15);
  s += r(cx - m * 0.8, yT - 10, m * 1.6, 9, MA.luz) + r(cx - m * 0.76, yT - 1, m * 1.52, 5, MA.som);
  /* torre: fuste, frontis, reloj, campanario, remate */
  const Y = (k) => yT - k * m; /* alturas en pasos */
  s += r(cx - tw, Y(3.72), tw * 2, 3.72 * m - 8, MA.luz) + r(cx - tw, Y(3.72), tw * 0.16, 3.72 * m - 60, MA.som) + r(cx + tw * 0.62, Y(3.7), 4, m * 2.3, MA.reb) + r(cx - tw * 0.62, Y(3.7), 4, m * 2.3, MA.reb);
  const hom = (d, w) => `M${n(cx - w)} ${n(Y(0.15))}V${n(Y(0.46))}C${n(cx - w * 0.72)} ${n(Y(0.48))} ${n(cx - w * 0.7)} ${n(Y(1.12))} ${n(cx)} ${n(Y(d))}C${n(cx + w * 0.7)} ${n(Y(1.12))} ${n(cx + w * 0.72)} ${n(Y(0.48))} ${n(cx + w)} ${n(Y(0.46))}V${n(Y(0.15))}Z`;
  s += f(hom(1.36, fw), MA.som, ` transform="translate(-6 -5)"`) + f(hom(1.32, fw), MA.luz) + l(`M${n(cx - fw * 0.86)} ${n(Y(0.4))}C${n(cx - fw * 0.62)} ${n(Y(0.46))} ${n(cx - fw * 0.6)} ${n(Y(1.02))} ${n(cx)} ${n(Y(1.18))}C${n(cx + fw * 0.6)} ${n(Y(1.02))} ${n(cx + fw * 0.62)} ${n(Y(0.46))} ${n(cx + fw * 0.86)} ${n(Y(0.4))}`, MA.som, 2.2);
  s += e(cx, Y(0.66), m * 0.2, m * 0.24, MA.som) + e(cx + 1.6, Y(0.65), m * 0.17, m * 0.21, MA.reb) + l(`M${n(cx - m * 0.1)} ${n(Y(0.66))}h${n(m * 0.2)}M${n(cx)} ${n(Y(0.78))}v${n(m * 0.25)}`, MA.som2, 1.6);
  /* perillas */
  const per = (x, y, k) => f(`M${n(x - 6 * k)} ${n(y)}h${n(12 * k)}l${n(-2.5 * k)} ${n(-6 * k)}c${n(5 * k)} ${n(-6 * k)} ${n(3 * k)} ${n(-13 * k)} ${n(-1.5 * k)} ${n(-17 * k)}l${n(-2 * k)} ${n(-10 * k)}l${n(-2 * k)} ${n(10 * k)}c${n(-4.5 * k)} ${n(4 * k)} ${n(-6.5 * k)} ${n(11 * k)} ${n(-1.5 * k)} ${n(17 * k)}z`, MA.luz) + f(`M${n(x - 6 * k)} ${n(y)}h${n(4 * k)}c${n(-5 * k)} ${n(-8 * k)} ${n(-2 * k)} ${n(-18 * k)} ${n(2 * k)} ${n(-33 * k)}l${n(-2 * k)} ${n(10 * k)}c${n(-4.5 * k)} ${n(4 * k)} ${n(-6.5 * k)} ${n(11 * k)} ${n(-1.5 * k)} ${n(17 * k)}z`, MA.som);
  s += per(cx - fw * 0.9, Y(0.46), 0.95) + per(cx + fw * 0.9, Y(0.46), 0.95);
  s += r(cx - tw - 5, Y(1.52), tw * 2 + 10, 5, MA.luz) + r(cx - tw, Y(1.52) + 5, tw * 2, 3.4, MA.som) + e(cx, Y(1.98), m * 0.33, m * 0.33, MA.som) + e(cx + 1.4, Y(1.98) + 1, m * 0.29, m * 0.29, "#FDF8EC") + l(Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `M${n(cx + 1.4 + m * 0.21 * Math.cos(a))} ${n(Y(1.98) + 1 + m * 0.21 * Math.sin(a))}L${n(cx + 1.4 + m * 0.25 * Math.cos(a))} ${n(Y(1.98) + 1 + m * 0.25 * Math.sin(a))}`; }).join(""), MA.tinta, 1.6) + l(`M${n(cx + 1.4)} ${n(Y(1.98) + 1)}l${n(-m * 0.13)} ${n(m * 0.05)}M${n(cx + 1.4)} ${n(Y(1.98) + 1)}l${n(m * 0.02)} ${n(m * 0.2)}`, MA.tinta, 2);
  s += r(cx - tw - 5, Y(2.42), tw * 2 + 10, 5, MA.luz) + r(cx - tw, Y(2.42) + 5, tw * 2, 3.4, MA.som);
  s += f(arco(cx, Y(3.42), Y(2.5), m * 0.36), MA.reb) + f(arco(cx + 4, Y(3.42) + 3, Y(2.5), m * 0.31), MA.tinta) + g("m-campana", f(`M${n(cx - 6)} ${n(Y(2.72))}c0 -14 1 -20 8 -21c7 1 8 7 8 21l4 5h-24z`, MA.oro)) + r(cx - m * 0.36, Y(2.52), m * 0.72, 3, MA.tinta);
  s += r(cx - tw - 8, Y(3.86), tw * 2 + 16, 8, MA.luz) + r(cx - tw - 2, Y(3.86) + 8, tw * 2 + 4, 4.5, MA.som) + r(cx - tw - 3, Y(3.96), tw * 2 + 6, 7, MA.luz) + r(cx - tw - 3, Y(3.96), tw * 0.3, 7, MA.som);
  for (const k of [-0.88, 0.88]) s += per(cx + k * tw, Y(3.95), 0.8);
  /* contorno del edificio: recorta la sombra de la nube */
  const R = (x, y, a, h) => `M${n(x)} ${n(y)}h${n(a)}v${n(h)}h${n(-a)}z`, P = (x, y, k) => (/ d="([^"]*)"/.exec(per(x, y, k)) || ["", ""])[1];
  silueta = R(x0 - 6, yT, W + 9, G - yT) + R(x0 - 7, yB - m * 0.34, W + 14, m * 0.34 + 2) + `M${n(x0 - 12)} ${n(yT - 5)}L${n(x0 + 14)} ${n(yT - 5 - hR)}H${n(x0 + W - 14)}L${n(x0 + W + 12)} ${n(yT - 5)}V${n(yT + 1)}H${n(x0 - 7)}Z` + R(cx - tw, Y(3.72), tw * 2, 3.72 * m) + hom(1.32, fw) + hom(1.36, fw).replace(/^M/, "M") + R(cx - tw - 5, Y(1.52), tw * 2 + 10, 5) + R(cx - tw - 5, Y(2.42), tw * 2 + 10, 5) + R(cx - tw - 8, Y(3.86), tw * 2 + 16, 8) + R(cx - tw - 3, Y(3.96), tw * 2 + 6, 7) + P(cx - fw * 0.9, Y(0.46), 0.95) + P(cx + fw * 0.9, Y(0.46), 0.95) + P(cx - 0.88 * tw, Y(3.95), 0.8) + P(cx + 0.88 * tw, Y(3.95), 0.8) + `M${n(cx - m * 0.42)} ${n(Y(3.95))}C${n(cx - m * 0.38)} ${n(Y(4.28))} ${n(cx - m * 0.14)} ${n(Y(4.3))} ${n(cx - m * 0.1)} ${n(Y(4.5))}H${n(cx + m * 0.1)}C${n(cx + m * 0.14)} ${n(Y(4.3))} ${n(cx + m * 0.38)} ${n(Y(4.28))} ${n(cx + m * 0.42)} ${n(Y(3.95))}Z`;
  s += f(`M${n(cx - m * 0.42)} ${n(Y(3.95))}C${n(cx - m * 0.38)} ${n(Y(4.28))} ${n(cx - m * 0.14)} ${n(Y(4.3))} ${n(cx - m * 0.1)} ${n(Y(4.5))}H${n(cx + m * 0.1)}C${n(cx + m * 0.14)} ${n(Y(4.3))} ${n(cx + m * 0.38)} ${n(Y(4.28))} ${n(cx + m * 0.42)} ${n(Y(3.95))}Z`, MA.luz) + f(`M${n(cx - m * 0.42)} ${n(Y(3.95))}C${n(cx - m * 0.38)} ${n(Y(4.28))} ${n(cx - m * 0.14)} ${n(Y(4.3))} ${n(cx - m * 0.1)} ${n(Y(4.5))}H${n(cx - 1)}C${n(cx - m * 0.05)} ${n(Y(4.3))} ${n(cx - m * 0.16)} ${n(Y(4.2))} ${n(cx - m * 0.14)} ${n(Y(3.95))}Z`, MA.som) + l(`M${n(cx)} ${n(Y(4.5))}V${n(Y(4.98))}M${n(cx - 7)} ${n(Y(4.84))}h14`, MA.tinta, 2);
  return s;
}

/* tres vecinos de espaldas, en primer plano: capa y galera, mantilla y peinetón, poncho y sombrero de ala */
function vecinos() {
  const o = "#14242F", o2 = "#22394A", lz = "#F6DDAE", p = "#7E4438"; let s = "";
  /* poncho */
  s += f("M-352 452C-350 398 -338 366 -308 352L-268 350C-236 364 -224 398 -222 452Z", "#6E3A34") + f("M-300 352C-296 380 -296 420 -298 452H-276C-276 420 -276 380 -278 350Z", "#51292A") + f("M-268 350C-236 364 -224 398 -222 452H-232C-236 404 -246 372 -274 354Z", "#C4704C");
  s += f("M-304 356C-306 338 -304 328 -300 320H-272C-268 330 -266 342 -268 356C-280 362 -292 362 -304 356Z", o) + f("M-326 318C-310 308 -306 290 -304 282C-300 270 -274 270 -270 282C-268 292 -264 308 -246 316C-262 326 -310 328 -326 318Z", o2) + f("M-270 282C-268 292 -264 308 -246 316C-252 320 -262 322 -272 323C-268 310 -272 294 -278 274C-274 275 -271 278 -270 282Z", lz) + f("M-304 304C-294 309 -280 309 -269 303L-268 296C-280 302 -294 302 -304 297Z", "#6E3A34");
  /* capa y galera */
  s += f("M-206 452C-204 392 -188 338 -150 322L-104 322C-66 338 -52 392 -50 452Z", o) + f("M-184 372C-176 344 -164 330 -148 322H-106C-90 330 -78 344 -70 372C-104 388 -150 388 -184 372Z", o2) + f("M-104 322C-66 338 -52 392 -50 452H-62C-66 398 -78 350 -112 328Z", lz) + l("M-128 330V384M-128 390V452", "#0C1820", 3);
  s += f("M-150 324C-152 300 -152 288 -148 274H-108C-104 288 -104 302 -106 324C-118 332 -138 332 -150 324Z", "#3A2620") + f("M-108 274C-104 288 -104 302 -106 324L-113 327C-111 306 -111 290 -114 274Z", "#C98A62") + f("M-156 322C-150 312 -106 312 -100 322L-104 334C-118 326 -138 326 -152 334Z", "#E9DCC3");
  s += f("M-176 270C-160 279 -98 279 -80 268C-84 262 -92 262 -98 262L-94 196C-108 188 -148 188 -162 196L-156 262C-164 263 -172 264 -176 270Z", o) + f("M-80 268C-84 262 -92 262 -98 262L-94 196C-98 194 -102 192 -107 191L-110 263L-108 274C-96 273 -86 271 -80 268Z", lz) + f("M-157 250C-140 257 -116 257 -98 250V262C-116 268 -140 268 -156 262Z", "#0C1820");
  /* mantilla y peinetón */
  s += f("M-58 452C-56 420 -48 396 -36 380C-30 366 -28 352 -24 340C-18 318 22 316 30 338C34 352 38 368 44 380C58 398 64 422 66 452Z", "#8E3E3A") + f("M30 338C34 352 38 368 44 380C58 398 64 422 66 452H54C52 424 46 402 34 386C26 372 26 352 20 332C25 332 28 334 30 338Z", "#F0A87E");
  s += f("M-30 346C-34 320 -30 300 -40 286C-36 262 -14 250 4 250C24 250 44 262 48 286C38 300 38 322 34 346C14 356 -10 356 -30 346Z", o) + l("M-30 284C-24 268 -10 259 4 259C20 259 32 268 38 284M-18 288C-14 277 -6 271 4 271C14 271 22 277 26 288M4 259V292M-14 263L-8 290M22 263L16 290", "#8D6B3C", 2.2) + f("M48 286C38 300 38 322 34 346L26 349C30 322 28 302 36 288C36 276 28 262 14 251C32 254 45 266 48 286Z", lz);
  s += l("M-24 356C-20 392 -26 424 -28 452M4 358C6 392 4 424 4 452M24 354C32 388 34 420 34 452", "#6B2C2C", 2.2);
  return s;
}
function gente(G) {
  const t = "#1B3040"; let s = "", d = "", q = "";
  const g = (x, y, k, tipo) => { q += `M${n(x)} ${n(y)}l${n(-46 * k)} ${n(-7 * k)}l${n(-22 * k)} ${n(1.5 * k)}l${n(62 * k)} ${n(8 * k)}z`;
    d += tipo ? `M${n(x - 5 * k)} ${n(y)}l${n(-1.5 * k)} ${n(-16 * k)}c0 ${n(-6 * k)} ${n(2 * k)} ${n(-9 * k)} ${n(4 * k)} ${n(-10 * k)}v${n(-3 * k)}h${n(-3.5 * k)}v${n(-1.6 * k)}h${n(2 * k)}v${n(-5.5 * k)}h${n(6 * k)}v${n(5.5 * k)}h${n(2 * k)}v${n(1.6 * k)}h${n(-3 * k)}v${n(3 * k)}c${n(3 * k)} ${n(k)} ${n(4 * k)} ${n(4 * k)} ${n(4 * k)} ${n(10 * k)}l${n(-1.5 * k)} ${n(16 * k)}z` : `M${n(x - 8 * k)} ${n(y)}c${n(k)} ${n(-8 * k)} ${n(4 * k)} ${n(-14 * k)} ${n(5 * k)} ${n(-17 * k)}c${n(-1 * k)} ${n(-6 * k)} ${n(-1 * k)} ${n(-13 * k)} ${n(3.5 * k)} ${n(-14 * k)}c${n(4.5 * k)} ${n(k)} ${n(4.5 * k)} ${n(8 * k)} ${n(3.5 * k)} ${n(14 * k)}c${n(k)} ${n(3 * k)} ${n(4 * k)} ${n(9 * k)} ${n(5 * k)} ${n(17 * k)}z`; };
  [[214, G + 9, 1, 1], [228, G + 10, 1, 0], [262, G + 6, .9, 1], [345, G + 8, .95, 1], [358, G + 9, .95, 1], [372, G + 7, .9, 0], [455, G + 13, 1.1, 1], [474, G + 14, 1.1, 0], [560, G + 8, .95, 1], [626, G + 16, 1.2, 1], [641, G + 17, 1.15, 1], [118, G + 12, 1.05, 0], [132, G + 13, 1.05, 1]].forEach((a) => g(...a));
  return f(q, "#6E7F88") + f(d, t);
}
const nube = (x, y, cx, cy, a, b) => Math.exp(-(((x - cx) / a) ** 2) - ((y - cy) / b) ** 2);
const tono = (x, y) => { const w = 10 * Math.sin(x / 70 + 1) + 7 * Math.sin(x / 31); return 0.98 * nube(x, y + w, -620, -116, 480, 62) + 0.85 * nube(x, y - w, -110, -104, 250, 50) + 0.44 * nube(x, y + w * 0.6, -60, -30, 170, 13) + 0.4 * nube(x, y - w * 0.5, 60, 34, 120, 12) + 0.36 * nube(x, y, 610, 60, 140, 10) + 0.32 * nube(x, y + w * 0.5, 560, 100, 90, 8) + 0.3 * nube(x, y, -640, 226, 200, 9) + 0.28 * nube(x, y, -300, 248, 180, 8) - 0.06; };
function mayoEscena() {
  const G = 352, cx = 330, m = 64;
  let s = g("m-nubes", cielo(-129, 300, 8, tono, MA.som2));
  /* caserío bajo, lejos, y el edificio vecino a la derecha */
  s += f(`M-2000 ${G}V306H-1200V296H-960V310H-742V300H-660V314H-520V304H-430V312H-300V300H-214V316H-120V308H-20V${G}Z`, "#A3B4BB") + f(`M-1200 296v-6H-960v6zM-742 300v-6h82v6zM-520 304v-6h90v6zM-300 300v-6h86v6z`, "#B98472");
  s += r(706, G - 138, 1940, 138, MA.reb) + f(`M700 ${G - 138}L724 ${G - 162}H2640V${G - 138}Z`, MA.tejaS) + Array.from({ length: 12 }, (_, i) => r(742 + i * 78, G - 112, 26, 38, MA.som2) + r(742 + i * 78, G - 48, 26, 48, MA.som2)).join("");
  /* plaza mojada: fajas de reflejo grabadas */
  s += r(-2000, G - 3, 4640, 110, MA.piso);
  let rf = "", rs = ""; const z = azar(4);
  for (let y = G + 6, k = 0; y < 462; y += 6.5 + k * 0.6, k++) for (let x = -1140; x < 1110;) { const a = 16 + z() * 70, h = 1 + k * 0.22; if (z() < 0.42) rf += `M${n(x)} ${n(y)}h${n(a)}l-4 ${n(h)}h${n(-a)}z`; else if (z() < 0.25) rs += `M${n(x)} ${n(y + 2)}h${n(a * 0.7)}l-3 ${n(h)}h${n(-a * 0.7)}z`; x += a + 10 + z() * 40; }
  s += f(rf, "#F4E8CE") + f(rs, "#A9A99B");
  /* reflejo de la torre en el agua */
  s += f(`M${cx - 50} ${G + 8}h104l-3 5h-104zM${cx - 44} ${G + 21}h92l-4 5h-92zM${cx - 52} ${G + 36}h84l-4 6h-84zM${cx - 36} ${G + 53}h80l-5 6h-80z`, "#FBF0DA");
  s += cabildo(cx, G, m);
  /* la sombra de la nube que se retira de la fachada */
  const x0 = cx - m * 5.75, W = m * 11.5;
  s += `<clipPath id="my-f"><path d="${silueta}"/></clipPath><g clip-path="url(#my-f)">` + g("m-sombra", f(`M${n(x0 - 1100)} ${G}V${n(G - m * 8)}H${n(x0 - 140)}L${n(x0 - 60)} ${G}Z`, "#2C4658", ' fill-opacity=".62"')) + "</g>";
  s += g("m-gente", gente(G)) + g("m-cerca", vecinos());
  escena("mayo", s);
}

/* ── 9 DE JULIO: la puerta que se abre ── */
const JU = { muro: "#F1DFC0", luz: "#FFF4DE", som: "#D3BDA9", som2: "#A98F8E", hon: "#6E5968", tinta: "#26314D", az: "#2A6A95", azL: "#5A9CC2", azS: "#1A4668", azH: "#102C45" };
/* Columna salomónica: el cordón sube en hélice; luz desde arriba a la izquierda. */
function salomonica(cx, y0, y1, R, p) {
  let luz = "", med = "", som = "", hon = "", ref = "", bri = "";
  const N = 7, G = (u) => -p * 0.62 * Math.asin(Math.max(-1, Math.min(1, u))) / Math.PI; /* surco visto de frente */
  const P = (i, u, v) => { /* v: 0 surco de abajo, 1 surco de arriba */ const b = Math.sin(Math.PI * v); return [cx + u * (R * 0.9 + R * 0.17 * b), y1 - i * p + G(u) - v * p]; };
  const zona = (i, u0, u1, v0, v1) => { let d = "", k = N; for (let j = 0; j <= k; j++) d += (j ? "L" : "M") + P(i, u0 + (u1 - u0) * j / k, typeof v0 === "function" ? v0(u0 + (u1 - u0) * j / k) : v0).map(n).join(" "); for (let j = 1; j <= 5; j++) d += "L" + P(i, u1, (typeof v0 === "function" ? v0(u1) : v0) + ((typeof v1 === "function" ? v1(u1) : v1) - (typeof v0 === "function" ? v0(u1) : v0)) * j / 5).map(n).join(" "); for (let j = k; j >= 0; j--) d += "L" + P(i, u0 + (u1 - u0) * j / k, typeof v1 === "function" ? v1(u0 + (u1 - u0) * j / k) : v1).map(n).join(" "); for (let j = 4; j >= 1; j--) d += "L" + P(i, u0, (typeof v0 === "function" ? v0(u0) : v0) + ((typeof v1 === "function" ? v1(u0) : v1) - (typeof v0 === "function" ? v0(u0) : v0)) * j / 5).map(n).join(" "); return d + "Z"; };
  for (let i = -1; y1 - i * p > y0 - p; i++) {
    luz += zona(i, -1, 1, 0, 1);
    med += zona(i, -1, 1, 0, (u) => 0.34 + 0.34 * Math.max(0, u + 0.15) ** 1.2);
    som += zona(i, -0.35, 1, 0, (u) => 0.1 + 0.62 * Math.max(0, (u + 0.35) / 1.35) ** 1.5);
    hon += zona(i, 0.12, 0.9, 0, (u) => 0.02 + 0.36 * Math.sin(Math.PI * (u - 0.12) / 0.78));
    ref += zona(i, 0.86, 1, 0.12, 0.62);
    bri += zona(i, -0.72, -0.1, (u) => 0.74 - 0.05 * u, 0.86);
  }
  return f(luz, JU.muro) + f(med, JU.som) + f(som, JU.som2) + f(hon, JU.hon) + f(ref, JU.som) + f(bri, JU.luz);
}
/* tablero de puerta en relieve */
function tablero(x, y, a, h) {
  const b = Math.min(7, a * 0.12);
  return r(x, y, a, h, JU.azS) + f(`M${n(x + a)} ${n(y)}V${n(y + h)}H${n(x)}l${n(b)} ${n(-b)}H${n(x + a - b)}V${n(y + b)}Z`, JU.azL) + r(x + b, y + b, a - 2 * b, h - 2 * b, JU.az) + f(`M${n(x + 2.3 * b)} ${n(y + h - 2.3 * b)}V${n(y + 2.3 * b)}H${n(x + a - 2.3 * b)}l${n(b * 0.8)} ${n(-b * 0.8)}H${n(x + 1.5 * b)}V${n(y + h - 1.5 * b)}Z`, JU.azL) + f(`M${n(x + a - 2.3 * b)} ${n(y + 2.3 * b)}V${n(y + h - 2.3 * b)}H${n(x + 2.3 * b)}l${n(-b * 0.8)} ${n(b * 0.8)}H${n(x + a - 1.5 * b)}V${n(y + 1.5 * b)}Z`, JU.azS);
}
/* sombra de una rama de naranjo sobre el muro */
function rama(x, y, sem, color) {
  const z = azar(sem); let d = "", h = "", fr = "";
  const br = (x, y, a, L, w) => { const x1 = x + L * Math.cos(a), y1 = y + L * Math.sin(a), px = -Math.sin(a) * w, py = Math.cos(a) * w; d += `M${n(x - px)} ${n(y - py)}L${n(x1 - px * 0.6)} ${n(y1 - py * 0.6)}L${n(x1 + px * 0.6)} ${n(y1 + py * 0.6)}L${n(x + px)} ${n(y + py)}Z`; const q = 5; for (let i = 0; i < q; i++) { const t = (i + 0.6) / q, sg = i % 2 ? 1 : -1, b = a + sg * (0.6 + z() * 0.5), k = 26 + z() * 20, X = x + (x1 - x) * t, Y = y + (y1 - y) * t, c = Math.cos(b), s = Math.sin(b), g = k * 0.3; h += `M${n(X)} ${n(Y)}Q${n(X + c * k * 0.45 - s * g)} ${n(Y + s * k * 0.45 + c * g)} ${n(X + c * k)} ${n(Y + s * k)}Q${n(X + c * k * 0.45 + s * g)} ${n(Y + s * k * 0.45 - c * g)} ${n(X)} ${n(Y)}Z`; } if (w > 1.6) { br(x1, y1, a + 0.35 + z() * 0.3, L * 0.76, w * 0.66); br(x1, y1, a - 0.3 - z() * 0.35, L * 0.7, w * 0.6); } else if (z() < 0.5) fr += `M${n(x1 - 13)} ${n(y1 + 12)}a13 13 0 1 0 26 0a13 13 0 1 0 -26 0z`; };
  br(x, y, 0.42, 120, 6);
  return f(d + h + fr, color);
}
function julioEscena() {
  const cx = 330, G = 428;
  let s = "";
  /* muro y zócalo */
  s += r(-2000, -400, 4640, 860, JU.muro) + r(-2000, G - 74, 4640, 90, "#E5CFAE") + r(-2000, G - 77, 4640, 3, JU.luz) + r(-2000, G - 74, 4640, 4, JU.som);
  s += g("m-rama", rama(-790, -190, 12, "#E0CBB0") + rama(-520, -260, 33, "#E0CBB0")) + g("m-rama m-rama--2", rama(-1130, -150, 21, "#E0CBB0") + rama(-90, -300, 45, "#E0CBB0"));
  /* sombra que la portada arroja sobre el muro, a la derecha */
  s += f(`M${cx + 222} -400H${cx + 292}V${G - 72}L${cx + 280} ${G}H${cx + 222}Z`, JU.som) + f(`M${cx + 222} -400H${cx + 246}V${G}H${cx + 222}Z`, JU.som2);
  /* portada */
  s += r(cx - 222, -400, 444, G + 400, JU.muro) + r(cx - 222, -400, 7, G + 400, JU.luz) + r(cx + 213, -400, 9, G + 400, JU.som);
  /* nichos de las columnas */
  for (const k of [-1, 1]) { const x = cx + k * 163; s += r(x - 50, -400, 100, 700, JU.som) + r(x - 50, -400, 16, 700, JU.som2) + r(x + 44, -400, 6, 700, JU.luz); }
  for (const k of [-1, 1]) {
    const x = cx + k * 163;
    s += f(`M${x + 24} -400H${x + 50}V292H${x + 24}Z`, JU.som2);
    s += salomonica(x, -150, 284, 35, 47);
    /* basa y pedestal */
    s += r(x - 42, 274, 84, 10, JU.muro) + r(x - 42, 274, 84, 3, JU.luz) + r(x + 14, 277, 28, 7, JU.som2) + r(x - 48, 284, 96, 12, JU.muro) + r(x - 48, 284, 96, 3, JU.luz) + r(x - 48, 293, 96, 5, JU.som2) + r(x - 44, 298, 88, G - 298, JU.muro) + r(x + 24, 298, 20, G - 298, JU.som) + r(x - 44, 298, 5, G - 298, JU.luz) + r(x - 44, 298, 88, 9, JU.som) + r(x - 30, 322, 50, 74, JU.som) + r(x - 25, 327, 45, 69, "#EAD6B6") + r(x - 50, G - 16, 100, 20, JU.muro) + r(x - 50, G - 16, 100, 3, JU.luz) + r(x + 26, G - 13, 24, 18, JU.som);
  }
  /* jamba y vano */
  s += r(cx - 113, -400, 226, G + 400, JU.muro) + r(cx - 113, -400, 5, G + 400, JU.luz) + r(cx + 104, -400, 9, G + 400, JU.som) + r(cx - 100, -400, 200, G + 400, JU.som2) + r(cx + 92, -400, 8, G + 400, JU.luz);
  /* interior: el zaguán en sombra y, al fondo, el patio al sol con su naranjo */
  const L = cx - 92;
  s += r(L, -400, 184, G + 400, "#1E1A2C") + f(`M${L} ${G}V${G - 40}L${L + 30} ${G - 74}H${L + 104}V${G}Z`, "#3A2D3C");
  { const x = L + 32, a = 72, y0 = 60, y1 = G - 74, A = `M${x} ${y1}V${y0 + 40}Q${x + a / 2} ${y0 - 26} ${x + a} ${y0 + 40}V${y1}Z`;
    s += `<clipPath id="jl-p"><path d="${A}"/></clipPath><g clip-path="url(#jl-p)">` + r(x, 0, a, 400, "#A9D0DC") + r(x, 176, a, 100, "#FBE9C6") + r(x, 168, a, 9, "#B2553A") + r(x, 177, a, 7, "#D9BE95") + f(`M${x + 2} 276V226q9 -15 18 0V276ZM${x + 28} 276V226q9 -15 18 0V276ZM${x + 54} 276V226q9 -15 18 0V276Z`, "#8A5648") + r(x, 276, a, 120, "#EDB868") + f(`M${x} 354V330L${x + a} 300V354Z`, "#C68A45");
    const z = azar(9); s += e(x + 47, 174, 29, 27, "#24492F") + f(`M${x + 47} 300C${x + 45} 262 ${x + 49} 236 ${x + 46} 206h6C${x + 53} 236 ${x + 51} 262 ${x + 54} 300Z`, "#4A2F28") + ["#2F5B3C", "#4C7F48", "#86AE5C"].map((c, k) => { let d = ""; for (let i = 0; i < 74 - k * 18; i++) { const t = z() * 6.28, q = Math.sqrt(z()) * (34 - k * 6), X = x + 48 - k * 6 + q * Math.cos(t), Y = 176 - k * 9 + q * 0.92 * Math.sin(t), b = z() * 3; d += `M${n(X)} ${n(Y)}q${n(5 * Math.cos(b))} ${n(5 * Math.sin(b) - 5)} ${n(11 * Math.cos(b))} ${n(11 * Math.sin(b))}q${n(-5 * Math.cos(b) - 2)} ${n(-5 * Math.sin(b) + 5)} ${n(-11 * Math.cos(b))} ${n(-11 * Math.sin(b))}z`; } return f(d, c); }).join("") + [[24, 168], [38, 190], [56, 172], [46, 152], [64, 192], [30, 184]].map(([a, b]) => e(x + a, b, 4.4, 4.4, "#D9661A") + e(x + a - 1.2, b - 1.4, 2, 1.8, "#FFB65A")).join("");
    s += "</g>" + l(`M${x} ${y1}V${y0 + 40}Q${x + a / 2} ${y0 - 26} ${x + a} ${y0 + 40}`, "#F1DFC0", 2.4); }
  /* luz que sale por la puerta entornada */
  s += g("m-luz", f(`M${L + 14} ${G}H${L + 112}L${L + 84} 460H${L - 60}Z`, "#FBE3B0"));
  /* hoja izquierda, abierta hacia adentro */
  { let hoja = "";
  hoja += f(`M${L} -400H${L + 30}V${G - 14}L${L} ${G}Z`, JU.azS) + f(`M${L + 27} -400h3V${G - 14}l-3 1.4z`, JU.azL);
  for (const [y, h] of [[-40, 96], [76, 96], [192, 96], [308, 86]]) hoja += f(`M${L + 7} ${y}L${L + 22} ${y + 4}V${y + h - 5}L${L + 7} ${y + h}Z`, JU.azH) + f(`M${L + 7} ${y + h}L${L + 22} ${y + h - 5}v-3L${L + 7} ${y + h - 4}Z`, JU.az);
  s += g("m-hoja", hoja); }
  /* hoja derecha, cerrada */
  s += r(cx + 12, -400, 80, G + 400, JU.az) + r(cx + 12, -400, 3, G + 400, JU.azL) + r(cx + 82, -400, 10, G + 400, JU.azS);
  for (const [y, h] of [[-46, 100], [72, 100], [190, 100], [308, 92]]) s += tablero(cx + 23, y, 54, h);
  s += e(cx + 18, 184, 5, 5, JU.azH) + e(cx + 17, 182, 4.4, 4.4, "#D9A24A") + e(cx + 16, 181, 1.6, 1.6, "#FFF0C8");
  /* umbral y vereda */
  s += r(cx - 113, G, 226, 14, "#CDB292") + r(-2000, G + 2, 4640, 12, "#C7AD8E") + r(-2000, G, 4640, 3, JU.luz);
  /* cornisa: sólo en el teléfono, donde el texto queda encima del portal */
  s += g("solo-telefono", r(-2000, -700, 4640, 700, JU.muro) + r(108, 0, 446, 30, "#EBD6B8") + f("M554 0h66v44l-66 -14z", JU.som) + r(108, 30, 446, 22, JU.hon, ' fill-opacity=".5"') + r(98, -8, 466, 14, "#EBD6B8") + r(98, 6, 466, 4, JU.som2) + r(86, -26, 490, 18, "#F6E7CC") + r(86, -8, 490, 4, JU.som2) + r(86, -28, 490, 3, JU.luz) + f("M576 -26h62v22l-62 -4z", JU.som) + r(554, -26, 22, 34, JU.som, ' fill-opacity=".6"'));
  escena("julio", s);

}

/* ── HALLOWEEN: la sombra tiene vida propia ── */
const HA = { n: "#1C0B1A", n1: "#381426", c: ["#5A1C26", "#8A2C22", "#BC4A1C", "#E2701F", "#F59A35", "#FFC765"], hueso: "#FBE7C3", verde: "#A9C23F", verdeL: "#DCE88A", verdeS: "#5E7A2C" };
const FL = [104, 268], KA = 3.35; /* llama y razón de homotecia: la sombra es la proyección exacta del aparato */
const mancha = (R, sem) => { const z = azar(sem), a = z() * 6, b = z() * 6; const pt = []; for (let i = 0; i < 26; i++) { const t = i * Math.PI / 13, q = R * (1 + 0.022 * Math.sin(3 * t + a) + 0.014 * Math.sin(7 * t + b)); pt.push([FL[0] + q * 1.12 * Math.cos(t), FL[1] - 10 + q * 0.94 * Math.sin(t)]); } const m = (a, b) => n((a[0] + b[0]) / 2) + " " + n((a[1] + b[1]) / 2); let d = "M" + m(pt[25], pt[0]); pt.forEach((p, i) => { d += "Q" + n(p[0]) + " " + n(p[1]) + " " + m(p, pt[(i + 1) % 26]); }); return d + "Z"; };
const cxm = 212, cym = 226, RB = 55;
/* contorno del balón de tres bocas */
function balon(g = 0) {
  const q = RB + g, w = 13 + g, a0 = Math.asin(w / q), y1 = cym - q * Math.cos(a0), al = 0.74, ws = 9.5 + g, b = Math.asin(ws / q);
  const P = (t) => [cxm + q * Math.sin(t), cym - q * Math.cos(t)];
  const boca = (sg) => { const c = Math.sin(al) * sg, s = -Math.cos(al), L = q + 34, px = Math.cos(al), py = Math.sin(al) * sg; /* eje (c,s), normal (px,py) */ return [[cxm + c * L - px * ws * 1, cym + s * L - py * ws], [cxm + c * L + px * ws, cym + s * L + py * ws]]; };
  const [i1, i2] = boca(-1), [d1, d2] = boca(1), p = (v) => n(v[0]) + " " + n(v[1]);
  const A = (t) => `A${n(q)} ${n(q)} 0 0 1 ${p(P(t))}`;
  return `M${p(P(-al - b))}L${p(i1)}L${p(i2)}L${p(P(-al + b))}${A(-a0)}L${n(cxm - w)} ${n(cym - q - 44)}H${n(cxm + w)}L${p(P(a0))}${A(al - b)}L${p(d1)}L${p(d2)}L${p(P(al + b))}A${n(q)} ${n(q)} 0 1 1 ${p(P(-al - b))}Z`;
}
const ojos = `<g class="ojo">${e(cxm - 21, cym - 4, 10.5, 12.5, "#000")}</g><g class="ojo">${e(cxm + 19, cym - 7, 10.5, 12.5, "#000")}</g>`;
const boca = [[-30, 24, 4.4], [-19, 31, 5.6], [-6, 34.5, 6.4], [8, 34, 5.8], [20, 29.5, 6.6], [31, 21, 4.6]];
/* rejas: borde de cada boca */
const labios = [[-0.74], [0], [0.74]].map(([t]) => { const L = t ? RB + 34 : RB + 44, w = t ? 13 : 17; const c = Math.sin(t), s = -Math.cos(t); return `M${n(cxm + c * L - Math.cos(t) * w)} ${n(cym + s * L - Math.sin(t) * w)}L${n(cxm + c * L + Math.cos(t) * w)} ${n(cym + s * L + Math.sin(t) * w)}`; }).join("");
/* soporte, nuez y pinza */
const soporte = `M296 60H303V398H296ZM232 398V390Q234 384 246 384H332Q344 384 346 390V398Z`;
const pinza = `M229 121H290V127H229ZM286 114H312V134H286ZM312 120h14v8h-14z`;
const dedos = `M231 116C222 108 208 108 198 114L200 119C210 114 220 115 226 121ZM231 132C222 140 208 140 198 134L200 129C210 134 220 133 226 127Z`;
function halloweenEscena() {
  let s = "";
  s += HA.c.map((c, i) => f(mancha([760, 560, 400, 262, 150, 78][i], 5 + i), c)).join("");
  /* la sombra */
  const tr = `matrix(${KA} 0 0 ${KA} ${n(FL[0] * (1 - KA))} ${n(FL[1] * (1 - KA))})`;
  const X = (v) => FL[0] + (v - FL[0]) * KA, Y = (v) => FL[1] + (v - FL[1]) * KA;
  s += `<g class="m-sombra-m"><g transform="${tr}">${f(balon(1), HA.n1)}${f(soporte + pinza + dedos, HA.n1)}${l(labios, HA.n1, 6)}</g>`;
  { const x = X(cxm), y = Y(cym);
    /* ojos entornados que miran hacia la llama, y una sonrisa torcida */
    const ojo = (dx, dy, k, i) => `<g class="m-ojo">` + f(`M${n(x + dx - 50 * k)} ${n(y + dy - 9 * k)}C${n(x + dx - 24 * k)} ${n(y + dy - 15 * k)} ${n(x + dx + 22 * k)} ${n(y + dy - 13 * k)} ${n(x + dx + 47 * k)} ${n(y + dy - 2 * k)}C${n(x + dx + 38 * k)} ${n(y + dy + 26 * k)} ${n(x + dx + 6 * k)} ${n(y + dy + 40 * k)} ${n(x + dx - 20 * k)} ${n(y + dy + 31 * k)}C${n(x + dx - 38 * k)} ${n(y + dy + 24 * k)} ${n(x + dx - 49 * k)} ${n(y + dy + 8 * k)} ${n(x + dx - 50 * k)} ${n(y + dy - 9 * k)}Z`, HA.c[4]) + `<g class="m-pupila">${f(`M${n(x + dx - 36 * k)} ${n(y + dy - 13 * k)}C${n(x + dx - 38 * k)} ${n(y + dy + 16 * k)} ${n(x + dx - 14 * k)} ${n(y + dy + 22 * k)} ${n(x + dx - 7 * k)} ${n(y + dy + 6 * k)}C${n(x + dx - 3 * k)} ${n(y + dy - 4 * k)} ${n(x + dx - 5 * k)} ${n(y + dy - 10 * k)} ${n(x + dx - 8 * k)} ${n(y + dy - 16 * k)}Z`, HA.n1)}</g></g>`;
    s += ojo(-72, -22, 1, 0) + ojo(52, -30, 1.12, 1);
    s += `<g class="m-risa">` + f(`M${n(x - 104)} ${n(y + 62)}C${n(x - 60)} ${n(y + 104)} ${n(x + 40)} ${n(y + 108)} ${n(x + 118)} ${n(y + 34)}C${n(x + 98)} ${n(y + 92)} ${n(x + 40)} ${n(y + 132)} ${n(x - 18)} ${n(y + 126)}C${n(x - 62)} ${n(y + 121)} ${n(x - 92)} ${n(y + 96)} ${n(x - 104)} ${n(y + 62)}Z`, HA.c[4]) + f(`M${n(x - 58)} ${n(y + 88)}l17 24l13 -16zM${n(x + 26)} ${n(y + 92)}l12 26l18 -36z`, HA.n1) + "</g></g>"; }
  /* mesada */
  s += r(-2000, 398, 4640, 70, HA.n) + r(-2000, 398, 4640, 3.4, HA.c[2]) + f("M-240 398H470L420 401.4H-190Z", HA.c[5]);
  /* soporte y pinza reales */
  s += f(soporte + pinza, HA.n) + r(296, 60, 2.2, 324, HA.c[4]) + f("M232 392Q234 384 246 384H332V386H248Q238 387 235 394Z", HA.c[4]) + f("M286 114h2v20h-2zM229 121H286V122.6H229Z", HA.c[4]);
  /* balón: vidrio, líquido, luz del lado de la llama */
  s += f(balon(0), HA.hueso, ' fill-opacity=".16"');
  s += `<clipPath id="hw-c"><path d="${balon(-3)}"/></clipPath><g clip-path="url(#hw-c)"><g class="m-liquido">` + r(120, cym - 26, 200, 120, HA.verdeS) + f(`M150 ${cym - 26}H${cxm + 14}C${cxm + 30} ${cym + 10} ${cxm + 10} ${cym + 50} ${cxm - 20} ${cym + 60}H150Z`, HA.verde) + f(`M150 ${cym - 26}H${cxm - 26}C${cxm - 40} ${cym} ${cxm - 44} ${cym + 20} ${cxm - 30} ${cym + 44}H150Z`, HA.verdeL) + e(cxm, cym - 26, RB, 5, HA.verdeL) + `</g>`;
  s += [[-24, 26, 5], [-9, 6, 3.6], [6, 34, 4], [22, 12, 5.6], [-2, -12, 2.6], [30, -8, 3], [-34, 2, 2.6]].map(([a, b, q], i) => `<g class="m-burbuja m-burbuja--${i % 3}">` + e(cxm + a, cym + b, q, q, HA.hueso) + e(cxm + a + q * 0.25, cym + b + q * 0.2, q * 0.72, q * 0.72, a < 0 ? HA.verdeL : HA.verde) + "</g>").join("") + "</g>";
  s += l(balon(-1), HA.hueso, 2.6) + l(labios, HA.hueso, 5) + l(`M${cxm - 47} ${cym + 6}A48 48 0 0 0 ${cxm - 26} ${cym + 40}`, "#fff", 4) + f(dedos, HA.n) + l(`M${cxm + 50} ${cym - 14}A52 52 0 0 1 ${cxm + 22} ${cym + 47}`, HA.c[5], 2.4);
  /* mechero de alcohol */
  const [x, y] = FL;
  s += f(`M${x - 46} 398C${x - 54} 372 ${x - 40} 344 ${x - 15} 338V326H${x + 15}V338C${x + 40} 344 ${x + 54} 372 ${x + 46} 398Z`, HA.n) + f(`M${x - 40} 394C${x - 44} 380 ${x - 40} 370 ${x - 34} 364H${x + 34}C${x + 40} 370 ${x + 44} 380 ${x + 40} 394Z`, "#7A2F22") + f(`M${x - 36} 364H${x + 36}L${x + 38} 370H${x - 38}Z`, HA.c[4]) + l(`M${x - 46} 396C${x - 53} 372 ${x - 40} 346 ${x - 15} 339M${x + 46} 396C${x + 53} 372 ${x + 40} 346 ${x + 15} 339`, HA.c[5], 2.4) + r(x - 17, 318, 34, 12, HA.n) + r(x - 17, 318, 34, 2.4, HA.c[5]) + f(`M${x - 5} 320V304H${x + 5}V320Z`, "#3A1A18") + l(`M${x} 340C${x - 4} 356 ${x + 8} 370 ${x - 2} 392`, "#3A1A18", 5);
  s += `<g class="m-llama">` + f(`M${x - 1} 218C${x + 6} 246 ${x + 26} 262 ${x + 25} 286C${x + 24} 303 ${x + 12} 310 ${x} 310C${x - 13} 310 ${x - 24} 302 ${x - 24} 285C${x - 24} 264 ${x - 7} 252 ${x - 1} 218Z`, HA.hueso) + f(`M${x} 258C${x + 4} 272 ${x + 13} 280 ${x + 13} 292C${x + 13} 302 ${x + 7} 308 ${x} 308C${x - 7} 308 ${x - 13} 302 ${x - 13} 291C${x - 13} 280 ${x - 3} 274 ${x} 258Z`, "#fff") + f(`M${x - 9} 296C${x - 9} 306 ${x - 5} 309 ${x} 309C${x + 5} 309 ${x + 9} 306 ${x + 9} 296C${x + 4} 303 ${x - 4} 303 ${x - 9} 296Z`, "#6FA8C9") + `</g>`;
  
  escena("halloween", s);
}

/* ── PASCUAS: una pysanka con estructuras reales ── */
const PA = { fondo: "#EDB23C", fondo2: "#DE9A2A", n: "#1D1A22", b: "#FBF3E1", am: "#F3B62F", na: "#E2701F", ro: "#C2272D", som: "#A9661C", som2: "#7E4512" };
/* contorno, en radios; mismo perfil que semiancho() */
const huevo = (R, x = 0, y = 0) => `M${n(x)} ${n(y - R * 1.42)}C${n(x + R * 0.6)} ${n(y - R * 1.42)} ${n(x + R)} ${n(y - R * 0.5)} ${n(x + R)} ${n(y + R * 0.05)}C${n(x + R)} ${n(y + R * 0.62)} ${n(x + R * 0.56)} ${n(y + R)} ${n(x)} ${n(y + R)}C${n(x - R * 0.56)} ${n(y + R)} ${n(x - R)} ${n(y + R * 0.62)} ${n(x - R)} ${n(y + R * 0.05)}C${n(x - R)} ${n(y - R * 0.5)} ${n(x - R * 0.6)} ${n(y - R * 1.42)} ${n(x)} ${n(y - R * 1.42)}Z`;
const PERFIL = (() => { const c = (t, a, b, d, g) => (1 - t) ** 3 * a + 3 * t * (1 - t) ** 2 * b + 3 * t * t * (1 - t) * d + t ** 3 * g, q = []; for (let i = 0; i <= 40; i++) q.push([c(i / 40, -1.42, -1.42, -0.5, 0.05), c(i / 40, 0, 0.6, 1, 1)]); for (let i = 1; i <= 40; i++) q.push([c(i / 40, 0.05, 0.62, 1, 1), c(i / 40, 1, 1, 0.56, 0)]); return q; })();
const semi = (v) => { for (let i = 1; i < PERFIL.length; i++) if (PERFIL[i][0] >= v) { const [a, p] = PERFIL[i - 1], [b, q] = PERFIL[i]; return p + ((v - a) / (b - a || 1)) * (q - p); } return 0; };
/* ── motivos: cada uno dibuja una pieza de ancho w y alto h centrada en el origen ── */
const M = {
  lobos: (w, h) => f(`M${n(-w / 2)} ${n(h / 2)}L0 ${n(-h / 2)}L${n(w / 2)} ${n(h / 2)}Z`, PA.b),
  lobosAb: (w, h) => f(`M${n(-w / 2)} ${n(-h / 2)}L0 ${n(h / 2)}L${n(w / 2)} ${n(-h / 2)}Z`, PA.b),
  /* red cristalina del NaCl, cara (100): aniones y cationes alternados, en contacto; radios 181 y 102 pm */
  sal: (w, h) => { const a = w / 2, k = a / (181 + 102), R = 181 * k, q = 102 * k, fil = Math.round(h / a); let s = ""; for (let j = 0; j < fil; j++) { const y = -h / 2 + a * (j + 0.5), p = j % 2; s += `<circle cx="${n(p ? a / 2 : -a / 2)}" cy="${n(y)}" r="${n(R * 0.93)}" fill="${PA.am}"/><circle cx="${n(p ? -a / 2 : a / 2)}" cy="${n(y)}" r="${n(q * 0.96)}" fill="${PA.b}"/>`; } return s; },
  /* grafeno: celda rectangular de cuatro átomos, enlaces iguales */
  grafeno: (w, h) => { const c = w / Math.sqrt(3), fil = Math.round(h / (3 * c)) || 1, g = h / fil; let d = ""; for (let j = 0; j < fil; j++) { const y = -h / 2 + j * g, u = g / 6; d += `M${n(-w / 2)} ${n(y + u)}L0 ${n(y)}L${n(w / 2)} ${n(y + u)}M0 ${n(y)}M${n(-w / 2)} ${n(y + u)}V${n(y + 3 * u)}M${n(w / 2)} ${n(y + u)}V${n(y + 3 * u)}M${n(-w / 2)} ${n(y + 3 * u)}L0 ${n(y + 4 * u)}L${n(w / 2)} ${n(y + 3 * u)}M0 ${n(y + 4 * u)}V${n(y + 6 * u)}`; } return l(d, PA.b, 2.6, ' stroke-linejoin="round" stroke-linecap="round"'); },
  /* McCabe-Thiele a reflujo total, α = 2,5, de xD = 0,95 a xB = 0,05 */
  mccabe: (w, h) => { const a = 2.5, m = w * 0.9, k = h * 0.9, X = (x) => -m / 2 + m * x, Y = (y) => k / 2 - k * y, eq = (x) => (a * x) / (1 + (a - 1) * x), inv = (y) => y / (a - (a - 1) * y); let c = ""; for (let i = 0; i <= 20; i++) c += (i ? "L" : "M") + n(X(i / 20)) + " " + n(Y(eq(i / 20))); let x = 0.95, y = 0.95, d = `M${n(X(x))} ${n(Y(y))}`, z = `M${n(X(x))} ${n(Y(y))}`; while (x > 0.05) { x = inv(y); d += `H${n(X(x))}`; z += `H${n(X(x))}`; y = x; d += `V${n(Y(y))}`; z += `V${n(Y(y))}`; } let pe = ""; for (let i = 1; i < 8; i++) pe += `M${n(X(i / 8))} ${n(Y(0))}V${n(Y(i / 8 - 0.09))}`; return f(c + `L${n(X(1))} ${n(Y(1))}H${n(X(0))}Z`, "#7E1620") + l(pe, PA.b, 1.7) + f(c + `L${n(X(1))} ${n(Y(1))}L${n(X(0))} ${n(Y(0))}Z`, PA.ro) + f(z + "Z", PA.am) + l(c, PA.b, 2.6) + l(`M${n(X(0))} ${n(Y(0))}L${n(X(1))} ${n(Y(1))}`, PA.b, 2.6) + l(d, PA.b, 2.2, ' stroke-linejoin="round"') + l(`M${n(X(0))} ${n(Y(1))}V${n(Y(0))}H${n(X(1))}V${n(Y(1))}Z`, PA.b, 2); },
  /* orbitales d: dx²−y² y dz², con el signo de cada lóbulo por color */
  orbitales: (w, h) => { const q = Math.min(w / 2, h) * 0.46, lob = (cx, t, c, L = q) => `<path d="M0 0C${n(L * 0.62)} ${n(-L * 0.25)} ${n(L * 0.62)} ${n(-L)} 0 ${n(-L)}C${n(-L * 0.62)} ${n(-L)} ${n(-L * 0.62)} ${n(-L * 0.25)} 0 0Z" transform="translate(${n(cx)} 0) rotate(${t})" fill="${c}" stroke="${PA.b}" stroke-width="2"/>`; const a = -w / 4, b = w / 4; return lob(a, 0, PA.ro) + lob(a, 180, PA.ro) + lob(a, 90, PA.am) + lob(a, 270, PA.am) + lob(b, 0, PA.am, q * 1.08) + lob(b, 180, PA.am, q * 1.08) + `<ellipse cx="${n(b)}" cy="0" rx="${n(q * 0.62)}" ry="${n(q * 0.2)}" fill="${PA.ro}" stroke="${PA.b}" stroke-width="2"/>` + lob(b, 0, PA.am, q * 1.08).replace('fill="' + PA.am + '"', 'fill="' + PA.am + '" clip-path="none"').slice(0, 0); },
  /* función de onda: seno */
  onda: (w, h) => { let d = ""; for (let i = 0; i <= 12; i++) d += (i ? "L" : "M") + n(-w / 2 + w * i / 12) + " " + n(-h * 0.36 * Math.sin(2 * Math.PI * i / 12)); return l(d, PA.am, 5) + `<circle cx="${n(w / 4)}" cy="${n(h * 0.12)}" r="${n(h * 0.1)}" fill="${PA.b}"/><circle cx="${n(-w / 4)}" cy="${n(-h * 0.12)}" r="${n(h * 0.1)}" fill="${PA.b}"/>`; },
};
/* [motivo, desde, hasta, piezas en la vuelta entera, fondo] */
const GUARDAS = [["lobos", -1.24, -1.1, 26, PA.n], ["sal", -1.07, -0.74, 22, PA.n], ["lobosAb", -0.71, -0.6, 40, PA.ro], ["orbitales", -0.57, -0.13, 9, PA.n], ["mccabe", -0.08, 0.36, 12, PA.n], ["lobos", 0.41, 0.52, 40, PA.ro], ["grafeno", 0.55, 0.78, 34, PA.n], ["onda", 0.8, 0.93, 14, PA.ro]];
function pysanka(R, id, giro = 0, filtro = GUARDAS, gira = false) {
  let s = f(huevo(R), PA.n);
  for (const [m, a, b, N0, fo] of filtro) {
    const v = (a + b) / 2, w = semi(v), Rb = R * w, h = R * (b - a);
    /* las redes cristalinas fijan su propio paso, para no deformarse */
    const N = m === "sal" ? Math.round((2 * Math.PI * Rb) / ((2 * h) / 3)) : m === "grafeno" ? Math.round((2 * Math.PI * Rb) / (h / Math.sqrt(3) / 1)) : N0, an = (2 * Math.PI * Rb) / N;
    s += `<rect x="${n(-R)}" y="${n(R * a)}" width="${n(2 * R)}" height="${n(h)}" fill="${fo}"/><defs><g id="${id}-${m}${n(a * 100)}">${M[m](an, h)}</g></defs>`;
    for (let i = 0; i < N; i++) { let t = (i * 2 * Math.PI) / N + giro; t = Math.atan2(Math.sin(t), Math.cos(t)); const vis = Math.cos(t) >= 0.03; if (!vis && !gira) continue; s += `<g${vis ? "" : ' visibility="hidden"'} data-a="${((i * 2 * Math.PI) / N).toFixed(3)}" data-r="${n(Rb)}" data-y="${n(R * v)}" class="m-pieza" transform="translate(${n(Rb * Math.sin(t))} ${n(R * v)}) scale(${Math.cos(t).toFixed(3)} 1)"><use href="#${id}-${m}${n(a * 100)}"/></g>`; }
    s += l(`M${n(-R)} ${n(R * a)}H${n(R)}M${n(-R)} ${n(R * b)}H${n(R)}`, PA.b, n(R * 0.011));
  }
  return `<clipPath id="${id}"><path d="${huevo(R)}"/></clipPath><g clip-path="url(#${id})">${s}` +
    /* volumen: luz desde arriba a la izquierda, dos medias tintas y el reflejo de la mesa */
    `<path d="M${-2 * R} ${-2 * R}H${2 * R}V${2 * R}H${-2 * R}Z${huevo(R * 1.02, -R * 0.2, -R * 0.1)}" fill="#33101A" fill-opacity=".3" fill-rule="evenodd"/><path d="M${-2 * R} ${-2 * R}H${2 * R}V${2 * R}H${-2 * R}Z${huevo(R * 1.03, -R * 0.1, -R * 0.055)}" fill="#1C0810" fill-opacity=".42" fill-rule="evenodd"/>` +
    l(huevo(R * 0.965, R * 0.012, R * 0.02), PA.am, n(R * 0.022), ` stroke-opacity=".6" stroke-dasharray="${n(R * 1.15)} 9999" stroke-dashoffset="${n(-R * 2.35)}" stroke-linecap="round"`) +
    `</g>` + f(`M${n(-R * 0.7)} ${n(-R * 0.36)}C${n(-R * 0.66)} ${n(-R * 0.68)} ${n(-R * 0.52)} ${n(-R * 0.94)} ${n(-R * 0.36)} ${n(-R * 1.08)}C${n(-R * 0.31)} ${n(-R * 1.1)} ${n(-R * 0.29)} ${n(-R * 1.05)} ${n(-R * 0.33)} ${n(-R)}C${n(-R * 0.48)} ${n(-R * 0.8)} ${n(-R * 0.58)} ${n(-R * 0.58)} ${n(-R * 0.63)} ${n(-R * 0.35)}C${n(-R * 0.65)} ${n(-R * 0.3)} ${n(-R * 0.7)} ${n(-R * 0.31)} ${n(-R * 0.7)} ${n(-R * 0.36)}Z`, "#fff", ' fill-opacity=".86"') + e(-R * 0.69, -R * 0.2, R * 0.032, R * 0.05, "#fff", ' fill-opacity=".86"');
}

/* huevo blanco, recién trazado con cera */
function blanco(R, id) {
  let g = ""; for (const y of [-0.5, -0.42, 0.24, 0.32]) g += `M${n(-R)} ${n(R * y)}H${n(R)}`; for (let i = -3; i <= 3; i++) { const x = R * 0.98 * Math.sin(i * 0.36), w = R * 0.2 * Math.cos(i * 0.36); g += `M${n(x - w)} ${n(R * 0.24)}L${n(x)} ${n(-R * 0.42)}L${n(x + w)} ${n(R * 0.24)}`; }
  return `<clipPath id="${id}"><path d="${huevo(R)}"/></clipPath><g clip-path="url(#${id})">${f(huevo(R), PA.b)}${l(g, "#5B4632", 2.4, ' stroke-linejoin="round"')}<path d="M${-2 * R} ${-2 * R}H${2 * R}V${2 * R}H${-2 * R}Z${huevo(R, R * 0.2, -R * 0.02)}" fill="#C98F4C" fill-opacity=".5" fill-rule="evenodd"/><path d="M${-2 * R} ${-2 * R}H${2 * R}V${2 * R}H${-2 * R}Z${huevo(R, R * 0.1, -R * 0.01)}" fill="#8A4F1E" fill-opacity=".45" fill-rule="evenodd"/></g>`;
}
function pascuasEscena() {
  let s = "";
  const MY = 316; /* borde de la mesa */
  s += r(-2000, MY, 4640, 130, PA.fondo2) + r(-2000, MY, 4640, 2.6, "#F8CF6E");
  /* sombra arrojada, hacia la derecha */
  s += f("M300 414C420 340 560 322 703 330V424C560 436 400 440 300 414Z", PA.som) + f("M306 418C400 384 520 372 610 380C560 420 420 440 306 418Z", PA.som2);
  /* aro de corcho, el mismo que sostiene los balones */
  const aro = (cx, cy, a, b) => ({ atras: e(cx, cy, a, b, "#8A5A32") + e(cx, cy + 2, a * 0.74, b * 0.62, "#5A331C"), frente: `<path d="M${cx - a} ${cy}A${a} ${b} 0 0 0 ${cx + a} ${cy}V${cy + 30}A${a} ${b} 0 0 1 ${cx - a} ${cy + 30}Z" fill="#C08A54"/><path d="M${cx + a * 0.28} ${n(cy + b * 0.96)}A${a} ${b} 0 0 0 ${cx + a} ${cy}V${cy + 30}A${a} ${b} 0 0 1 ${cx + a * 0.28} ${n(cy + b * 0.96 + 30)}Z" fill="#7E4F2C"/><path d="M${cx - a} ${cy}A${a} ${b} 0 0 0 ${cx + a * 0.28} ${n(cy + b * 0.96)}" fill="none" stroke="#E8BC83" stroke-width="3"/>` });
  const A = aro(352, 372, 132, 30);
  s += A.atras + `<g transform="translate(362 150) rotate(-13)" class="m-huevo">${pysanka(236, "ps-a", 0.12, GUARDAS, true)}</g>` + `<path d="M221 374A132 30 0 0 0 483 374V381A132 30 0 0 1 221 381Z" fill="#5A331C" fill-opacity=".55"/>` + A.frente;
  const z = [[258, 398], [292, 410], [330, 421], [376, 424], [410, 414], [452, 402], [276, 388], [350, 408], [430, 420], [238, 386]]; s += z.map(([x, y], i) => e(x, y, 2.6 + i % 3, 1.5, i % 2 ? "#8A5A32" : "#E0AE74")).join("");
  /* huevo blanco acostado */
  s += f("M74 410C120 388 176 384 222 392C190 412 130 420 74 410Z", PA.som) + `<g transform="translate(96 366) rotate(76)">${blanco(46, "ps-b")}</g>` + e(94, 412, 34, 3.4, PA.som2);
  
  escena("pascuas", s);
}

/* ── GUIRNALDAS (480 × 96 y 480 × 30) ───────────────────────── */
const comba = (x, paso, fl, y0) => { const t = (((x / paso) % 1) + 1) % 1; return y0 + fl * 4 * t * (1 - t); };
const cuerda = (paso, fl, y0, c, w) => { let d = ""; for (let x = 0; x <= 480; x += 8) d += (x ? "L" : "M") + x + " " + n(comba(x, paso, fl, y0)); return l(d, c, w); };
const CEL = "#6CACE4", CELS = "#3F7FBD", BL = "#FBFAF5", BLS = "#C9D3DE";
function escarapela(x, y, q, cintas = true) {
  let s = "";
  if (cintas) s += f(`M${n(x - q * 0.55)} ${n(y + q * 0.5)}L${n(x - q * 0.9)} ${n(y + q * 2.5)}l${n(q * 0.42)} ${n(-q * 0.34)}l${n(q * 0.36)} ${n(q * 0.42)}L${n(x + q * 0.1)} ${n(y + q * 0.5)}Z`, CEL) + f(`M${n(x - q * 0.55)} ${n(y + q * 0.5)}L${n(x - q * 0.9)} ${n(y + q * 2.5)}l${n(q * 0.2)} ${n(-q * 0.16)}L${n(x - q * 0.3)} ${n(y + q * 0.6)}Z`, CELS) + f(`M${n(x + q * 0.55)} ${n(y + q * 0.5)}L${n(x + q * 0.9)} ${n(y + q * 2.5)}l${n(-q * 0.42)} ${n(-q * 0.34)}l${n(-q * 0.36)} ${n(q * 0.42)}L${n(x - q * 0.1)} ${n(y + q * 0.5)}Z`, BL) + f(`M${n(x - q * 0.1)} ${n(y + q * 0.5)}L${n(x + q * 0.12)} ${n(y + q * 2.58)}l${n(q * 0.18)} ${n(-q * 0.2)}L${n(x + q * 0.14)} ${n(y + q * 0.5)}Z`, BLS);
  const N = q > 10 ? 22 : 14, an = (R, c1, c2) => { let a = "", b = ""; for (let i = 0; i < N; i++) { const t0 = (i * 2 * Math.PI) / N, t1 = t0 + (2 * Math.PI) / N, tm = (t0 + t1) / 2, P = (t, k) => n(x + R * k * Math.cos(t)) + " " + n(y + R * k * Math.sin(t)); a += `M${n(x)} ${n(y)}L${P(t0, 0.97)}L${P(tm, 1.03)}L${P(tm, 0)}Z`; b += `M${n(x)} ${n(y)}L${P(tm, 1.03)}L${P(t1, 0.97)}Z`; } return f(a, c1) + f(b, c2); };
  return s + e(x - q * 0.08, y + q * 0.1, q * 1.02, q * 1.02, "#1B3040", ' fill-opacity=".28"') + an(q, CEL, CELS) + an(q * 0.68, BL, BLS) + an(q * 0.34, CEL, CELS);
}
function colgadura(x0, paso, fl, y0, alto) {
  const P = (t, h) => { const k = 4 * t * (1 - t); return n(x0 + paso * t) + " " + n(y0 + fl * k + alto * k * h); };
  const b = (h0, h1, c, t0 = 0, t1 = 1) => { let d = "", q = ""; for (let i = 0; i <= 14; i++) { const t = t0 + ((t1 - t0) * i) / 14; d += (i ? "L" : "M") + P(t, h0); q = "L" + P(t, h1) + q; } return f(d + q + "Z", c); };
  const pliegue = (h, k, c) => { let d = "", q = ""; for (let i = 0; i <= 14; i++) { const t = 0.03 + (0.94 * i) / 14, u = 0.12 * Math.sin(Math.PI * t) * (1.25 - t); d += (i ? "L" : "M") + P(t, h); q = "L" + P(t, h + u * k) + q; } return f(d + q + "Z", c); };
  return b(0, 0.34, CEL) + b(0.34, 0.67, BL) + b(0.67, 1, CEL) + pliegue(0.12, 0.8, CELS) + pliegue(0.24, 0.8, CELS) + pliegue(0.44, 0.8, BLS) + pliegue(0.56, 0.9, BLS) + pliegue(0.76, 0.8, CELS) + pliegue(0.9, 0.8, CELS);
}
function mayoCenefa() {
  let s = ""; for (const x of [0, 160, 320]) s += colgadura(x, 160, 12, 3, 34); for (const x of [0, 160, 320, 480]) s += escarapela(x, 20, 16.5);
  guardar("mayo-cenefa", 480, 96, s);
  s = ""; for (let x = 0; x < 480; x += 80) s += colgadura(x, 80, 5, 1, 13); for (let x = 0; x <= 480; x += 80) s += escarapela(x, 9.5, 8);
  guardar("mayo-cenefa-corta", 480, 30, s);
}
/* hoja de laurel a dos tintas, con la nervadura como límite de la sombra */
const laurel = (x, y, a, L) => { const c = Math.cos(a), q = Math.sin(a), w = L * 0.27, p = (u, v) => n(x + c * u - q * v) + " " + n(y + q * u + c * v); return [`M${p(0, 0)}Q${p(L * 0.42, -w)} ${p(L, 0)}Z`, `M${p(0, 0)}Q${p(L * 0.42, w)} ${p(L, 0)}Z`]; };
const naranja = (x, y, q) => e(x, y, q, q, "#C9540F") + e(x - q * 0.14, y - q * 0.14, q * 0.84, q * 0.84, "#EB7F22") + e(x - q * 0.36, y - q * 0.38, q * 0.24, q * 0.2, "#FFD08F");
const azahar = (x, y, q) => { let a = "", b = ""; for (let i = 0; i < 5; i++) { const t = -Math.PI / 2 + (i * 2 * Math.PI) / 5, [u, v] = laurel(x, y, t, q); a += u; b += v; } return f(a, "#FFFDF6") + f(b, "#DDD6C8") + e(x, y, q * 0.24, q * 0.24, "#EDB23C"); };
const mono = (x, y, k) => { const p = (a, b) => n(x + a * k) + " " + n(y + b * k); return f(`M${p(-2, 1)}L${p(-15, 30)}L${p(-8, 27)}L${p(-3, 33)}L${p(3, 2)}Z`, BL) + f(`M${p(-2, 1)}L${p(-15, 30)}L${p(-11.5, 28.5)}L${p(0, 2)}Z`, BLS) + f(`M${p(2, 1)}L${p(15, 30)}L${p(8, 27)}L${p(3, 33)}L${p(-3, 2)}Z`, CEL) + f(`M${p(0, 2)}L${p(3, 33)}L${p(5.4, 30)}L${p(2, 1)}Z`, CELS) + f(`M${p(0, 0)}C${p(-10, -14)} ${p(-24, -12)} ${p(-23, 0)}C${p(-23, 11)} ${p(-10, 10)} ${p(0, 0)}Z`, CEL) + f(`M${p(-3, 0)}C${p(-10, -6)} ${p(-19, -5)} ${p(-19, 1)}C${p(-18, 8)} ${p(-9, 7)} ${p(-3, 0)}Z`, CELS) + f(`M${p(0, 0)}C${p(10, -14)} ${p(24, -12)} ${p(23, 0)}C${p(23, 11)} ${p(10, 10)} ${p(0, 0)}Z`, BL) + f(`M${p(3, 0)}C${p(10, -6)} ${p(19, -5)} ${p(19, 1)}C${p(18, 8)} ${p(9, 7)} ${p(3, 0)}Z`, BLS) + f(`M${p(-4.5, -5)}Q${p(0, -7)} ${p(4.5, -5)}L${p(4.5, 5)}Q${p(0, 7)} ${p(-4.5, 5)}Z`, CELS) + f(`M${p(-4.5, -5)}Q${p(-1, -6.6)} ${p(1.4, -6)}L${p(0.6, 6)}Q${p(-2, 6.4)} ${p(-4.5, 5)}Z`, CEL); };
function guirnaldaLaurel(paso, fl, y0, L, sep) { let a = "", b = "", c = "", d = ""; for (let x = 0, k = 0; x < 480; x += sep, k++) { const y = comba(x, paso, fl, y0), dir = (x % paso) / paso < 0.5 ? 0.25 : Math.PI - 0.25, [u, v] = laurel(x, y, dir + (k % 2 ? 0.55 : -0.62), L * (0.85 + 0.3 * ((k * 7) % 5) / 5)); if (k % 3) { a += u; b += v; } else { c += u; d += v; } } return cuerda(paso, fl, y0, "#1E4A33", 2) + f(c, "#3E7F4E") + f(d, "#225438") + f(a, "#5E9C58") + f(b, "#2F6A45"); }
function julioCenefa() {
  let s = guirnaldaLaurel(160, 24, 8, 20, 6.4);
  for (let x = 0; x < 480; x += 160) for (const [dx, t] of [[40, 0], [62, 1], [84, 0], [100, 1], [124, 0]]) { const y = comba(x + dx, 160, 24, 8); s += t ? naranja(x + dx, y + 6, 8) : azahar(x + dx, y + 2, 10); }
  for (const x of [0, 160, 320, 480]) s += mono(x, 15, 1.2);
  guardar("julio-cenefa", 480, 96, s);
  s = guirnaldaLaurel(80, 10, 3, 11, 4.4); for (let x = 0; x < 480; x += 80) s += azahar(x + 28, comba(28, 80, 10, 3) + 1, 6) + azahar(x + 54, comba(54, 80, 10, 3) + 1, 6) + naranja(x + 41, comba(41, 80, 10, 3) + 4, 5); for (let x = 0; x <= 480; x += 80) s += mono(x, 7, 0.6);
  guardar("julio-cenefa-corta", 480, 30, s);
}
/* material de vidrio con mirada: [contorno del líquido, vidrio, centro y tamaño de los ojos] */
function vidrio(tipo, x, y, q, c1, c2) {
  const p = (a, b) => n(x + a * q) + " " + n(y + b * q); let v, li, ls, oy = 0, k = 1;
  if (tipo === "balon") { v = `M${p(-0.26, 0)}V${n(y + 0.62 * q)}A${n(q)} ${n(q)} 0 1 0 ${p(0.26, 0.62)}V${n(y)}`; li = `M${p(-0.88, 1.3)}A${n(q * 0.9)} ${n(q * 0.9)} 0 1 0 ${p(0.88, 1.3)}Z`; ls = `M${p(0.2, 1.3)}C${p(0.5, 1.75)} ${p(0.3, 2.2)} ${p(-0.2, 2.44)}A${n(q * 0.9)} ${n(q * 0.9)} 0 0 0 ${p(0.88, 1.3)}Z`; oy = 1.62; }
  else if (tipo === "erlen") { v = `M${p(-0.26, 0)}V${n(y + 0.8 * q)}L${p(-0.98, 2.3)}Q${p(-1.05, 2.5)} ${p(-0.82, 2.5)}H${n(x + 0.82 * q)}Q${p(1.05, 2.5)} ${p(0.98, 2.3)}L${p(0.26, 0.8)}V${n(y)}`; li = `M${p(-0.5, 1.4)}L${p(-0.9, 2.26)}Q${p(-0.94, 2.42)} ${p(-0.78, 2.42)}H${n(x + 0.78 * q)}Q${p(0.94, 2.42)} ${p(0.9, 2.26)}L${p(0.5, 1.4)}Z`; ls = `M${p(0.14, 1.4)}L${p(0.42, 2.42)}H${n(x + 0.78 * q)}Q${p(0.94, 2.42)} ${p(0.9, 2.26)}L${p(0.5, 1.4)}Z`; oy = 1.88; k = 0.8; }
  else { v = `M${p(-0.4, 0)}V${n(y + 2.3 * q)}A${n(q * 0.4)} ${n(q * 0.4)} 0 0 0 ${p(0.4, 2.3)}V${n(y)}`; li = `M${p(-0.32, 0.9)}V${n(y + 2.3 * q)}A${n(q * 0.32)} ${n(q * 0.32)} 0 0 0 ${p(0.32, 2.3)}V${n(y + 0.9 * q)}Z`; ls = `M${p(0.06, 0.9)}V${n(y + 2.6 * q)}A${n(q * 0.32)} ${n(q * 0.32)} 0 0 0 ${p(0.32, 2.3)}V${n(y + 0.9 * q)}Z`; oy = 1.45; k = 0.42; }
  const ojo = (dx, m) => `M${p(dx - 0.26 * m, oy - 0.06 * m)}Q${p(dx, oy - 0.1 * m)} ${p(dx + 0.26 * m, oy + 0.02 * m)}Q${p(dx + 0.1 * m, oy + 0.3 * m)} ${p(dx - 0.1 * m, oy + 0.22 * m)}Q${p(dx - 0.26 * m, oy + 0.14 * m)} ${p(dx - 0.26 * m, oy - 0.06 * m)}Z`;
  return f(v + "Z", "#FBE7C3", ' fill-opacity=".14"') + f(li, c1) + f(ls, c2) + f(ojo(-0.32 * k, k) + ojo(0.34 * k, k * 1.08), "#2A0F1E") + l(v, "#FBE7C3", n(Math.max(1.1, q * 0.09)), ' stroke-linejoin="round"') + l(`M${p(tipo === "tubo" ? -0.52 : -0.4, 0)}H${n(x + (tipo === "tubo" ? 0.52 : 0.4) * q)}`, "#FBE7C3", n(Math.max(1.6, q * 0.16))) + l(`M${p(tipo === "tubo" ? -0.2 : -0.62, tipo === "tubo" ? 1.1 : 1.6)}q${n(tipo === "tubo" ? 0 : -q * 0.02)} ${n(q * 0.25)} ${n(tipo === "tubo" ? 0 : q * 0.14)} ${n(q * 0.42)}`, "#fff", n(Math.max(1, q * 0.09)), ' stroke-linecap="round" stroke-opacity=".85"');
}
const LIQ = [["#F59A35", "#C8581A"], ["#A9C23F", "#5E7A2C"], ["#E4555F", "#8A2338"], ["#B06CC4", "#5C2A70"]];
function halloweenCenefa() {
  let s = cuerda(160, 10, 2, "#FBE7C3", 1.4);
  [["balon", 40, 14, 14, 0], ["tubo", 80, 12, 17, 2], ["erlen", 122, 14, 15, 1], ["balon", 188, 10, 17, 3], ["erlen", 240, 18, 17, 0], ["tubo", 280, 12, 17, 1], ["balon", 330, 16, 13, 2], ["erlen", 382, 12, 14, 3], ["balon", 434, 16, 16, 1]].forEach(([t, x, L, q, c]) => { const y = comba(x, 160, 10, 2); s += l(`M${x} ${n(y)}V${n(y + L)}`, "#FBE7C3", 1.1) + vidrio(t, x, y + L, q, ...LIQ[c]); });
  guardar("halloween-cenefa", 480, 96, s);
  s = cuerda(80, 4, 1, "#FBE7C3", 1.1); for (let i = 0; i < 12; i++) { const x = 20 + i * 40, y = comba(x, 80, 4, 1); s += vidrio(["balon", "erlen", "tubo"][i % 3], x, y + 2, i % 3 === 2 ? 8 : 8.6, ...LIQ[i % 4]); }
  guardar("halloween-cenefa-corta", 480, 30, s);
}
/* pysanka chica: las mismas guardas, simplificadas */
function pysankita(x, y, R, k) {
  const id = "pq" + n(x) + k, ba = [PA.n, PA.ro, PA.n, "#1F5A48"][k % 4], X = (a) => n(x + a * R), Y = (a) => n(y + a * R); let s = f(huevo(R, x, y), ba);
  const zz = (v, h, N, c) => { let d = ""; for (let i = 0; i <= N; i++) { const a = -1.5 + (3 * i) / N; d += (i ? "L" : "M") + X(Math.sin(a)) + " " + Y(v + (i % 2 ? -h : h)); } return l(d, c, n(R * 0.09), ' stroke-linejoin="round"'); };
  const pt = (v, q, N, c) => Array.from({ length: N }, (_, i) => { const a = -1.3 + (2.6 * (i + 0.5)) / N; return e(x + R * semi(v) * Math.sin(a), y + v * R, R * q * Math.cos(a), R * q, c); }).join("");
  const fr = (a, b, c) => r(x - R, y + a * R, 2 * R, (b - a) * R, c) + r(x - R, y + a * R - R * 0.03, 2 * R, R * 0.06, PA.b) + r(x - R, y + b * R - R * 0.03, 2 * R, R * 0.06, PA.b);
  s += k % 2 ? fr(-0.45, 0.2, PA.n) + zz(-0.12, 0.2, 9, PA.am) + pt(-0.75, 0.09, 4, PA.b) + pt(0.5, 0.1, 5, PA.b) : fr(-0.8, -0.45, PA.ro) + fr(0.12, 0.5, PA.ro) + pt(-0.16, 0.17, 5, PA.am) + pt(-0.16, 0.07, 5, PA.b) + zz(-0.62, 0.1, 9, PA.b) + zz(0.31, 0.11, 11, PA.b);
  return `<clipPath id="${id}"><path d="${huevo(R, x, y)}"/></clipPath><g clip-path="url(#${id})">${s}<path d="M${n(x - 2 * R)} ${n(y - 2 * R)}h${n(4 * R)}v${n(4 * R)}h${n(-4 * R)}z${huevo(R, x - R * 0.2, y - R * 0.1)}" fill="#1C0810" fill-opacity=".45" fill-rule="evenodd"/></g>` + f(`M${X(-0.62)} ${Y(-0.35)}C${X(-0.58)} ${Y(-0.7)} ${X(-0.46)} ${Y(-0.9)} ${X(-0.34)} ${Y(-1)}C${X(-0.42)} ${Y(-0.78)} ${X(-0.46)} ${Y(-0.55)} ${X(-0.48)} ${Y(-0.33)}Z`, "#fff", ' fill-opacity=".8"');
}
function pascuasCenefa() {
  let s = cuerda(160, 14, 3, PA.b, 1.6);
  [[26, 12, 12, 0], [68, 18, 15, 1], [112, 10, 11.5, 3], [152, 8, 10, 2], [198, 16, 14, 2], [246, 16, 16, 0], [292, 12, 12, 1], [350, 12, 12, 3], [398, 18, 16, 2], [446, 10, 12, 1]].forEach(([x, L, R, k]) => { const y = comba(x, 160, 14, 3); s += l(`M${x} ${n(y)}V${n(y + L)}`, PA.b, 1.1) + e(x, y + L * 0.45, 2.6, 2.6, PA.am) + pysankita(x, y + L + R * 1.42, R, k); });
  guardar("pascuas-cenefa", 480, 96, s);
  s = cuerda(80, 4, 1, PA.b, 1.1); for (let i = 0; i < 12; i++) { const x = 20 + i * 40, y = comba(x, 80, 4, 1), R = i % 2 ? 7.4 : 8.6; s += pysankita(x, y + 1 + R * 1.42, R, i % 4); }
  guardar("pascuas-cenefa-corta", 480, 30, s);
}

/* ── CROMATOGRAMA DE LAS PORTADAS (1000 × 320) ──────────────── */
const PICOS = [[250, 34, 44, 150], [406, 42, 56, 262], [590, 48, 66, 196], [804, 60, 78, 120]];
const pico = (x, [c, a, b, h]) => h * Math.exp(-0.5 * ((x - c) / (x < c ? a : b)) ** 2);
const cerro = (p) => { let d = ""; const x0 = p[0] - p[1] * 4, x1 = Math.min(1000, p[0] + p[2] * 4.2); for (let x = x0; x <= x1; x += 7) d += (d ? "L" : "M") + n(x) + " " + n(320 - pico(x, p)); return d + `L${n(x1)} 320L${n(x0)} 320Z`; };
/* cada pico: cara en luz, cara en sombra y lo que lleve adentro */
function picos(id, orden, dentro, luzIzq, sombra) {
  return orden.map((i) => { const p = PICOS[i], [c, a, b, h] = p, k = luzIzq ? 1 : -1, w = luzIzq ? b : a; let t = `M${n(c + k * 3)} ${320 - h - 6}C${n(c + k * w * 0.35)} ${n(320 - h * 0.72)} ${n(c + k * w * 0.2)} ${n(320 - h * 0.35)} ${n(c + k * w * 0.75)} 320H${n(c + k * w * 4.3)}V${320 - h - 6}Z`; return `<clipPath id="${id}${i}"><path d="${cerro(p)}"/></clipPath><g clip-path="url(#${id}${i})">${dentro(p, i)}${f(t, sombra[0], ` fill-opacity="${sombra[1]}"`)}</g>`; }).join("");
}
function mayoTrazo(suf, luz, som, vano, cieloC) {
  let s = ""; const z = azar(6); let d = ""; for (let y = 20; y < 150; y += 9) for (let k = 0; k < 2; k++) { const x = 440 + z() * 470, L = 60 + z() * 170, h = 0.8 + z() * 2.4; d += `M${n(x - L)} ${y}Q${n(x)} ${n(y - h * 2)} ${n(x + L)} ${y}Q${n(x)} ${n(y + h * 2)} ${n(x - L)} ${y}Z`; } s += f(d, cieloC, ' fill-opacity=".55"');
  s += picos("mt", [3, 0, 2, 1], ([c, , , h]) => { let q = r(0, 0, 1000, 320, luz), a = "", b = ""; for (let fi = 0, y = 316; y > 320 - h + 40; fi++, y -= 46) { for (let x = c - 300; x < c + 340; x += 30) a += `M${n(x - 9)} ${y}V${y - 22}a9 9 0 0 1 18 0V${y}z`; b += `M${c - 300} ${y + 2}h660`; } return q + f(a, vano) + l(b, som, 3); }, false, [som, ".62"]);
  guardar("mayo-trazo" + suf, 1000, 320, s);
}
function julioTrazo(suf, luz, som, surco) {
  const s = picos("jt", [3, 0, 2, 1], ([c, a, b, h]) => { let q = r(0, 0, 1000, 320, luz), d = "", t = ""; for (let y = 320 - h - 40; y < 380; y += 30) { d += `M${c - a * 4} ${y + 34}C${c - a} ${y + 26} ${c + b} ${y + 2} ${c + b * 4.2} ${y - 8}`; t += `M${c - a * 4} ${y + 34}C${c - a} ${y + 26} ${c + b} ${y + 2} ${c + b * 4.2} ${y - 8}V${y + 1}C${c + b} ${y + 13} ${c - a} ${y + 31} ${c - a * 4} ${y + 37}Z`; } return q + f(t, som) + l(d, surco, 2.6); }, true, [som, ".7"]);
  guardar("julio-trazo" + suf, 1000, 320, s);
}
function halloweenTrazo(suf, masa, filo, aros) {
  let s = aros.map((c, i) => e(498, 262, [250, 172, 104, 50][i], [226, 154, 92, 44][i], c)).join("");
  s += picos("ht", [3, 0, 2, 1], () => r(0, 0, 1000, 320, masa), true, ["#000", ".22"]);
  const ojos = (x, y, k, c) => { const o = (dx, m) => `M${n(x + (dx - 26) * k)} ${n(y - 5 * k * m)}Q${n(x + dx * k)} ${n(y - 10 * k * m)} ${n(x + (dx + 26) * k)} ${n(y + 2 * k)}Q${n(x + (dx + 10) * k)} ${n(y + 26 * k * m)} ${n(x + (dx - 10) * k)} ${n(y + 20 * k * m)}Q${n(x + (dx - 26) * k)} ${n(y + 12 * k * m)} ${n(x + (dx - 26) * k)} ${n(y - 5 * k * m)}Z`; return f(o(-32, 1) + o(34, 1.1), c); };
  s += [[250, 236, 0.52], [410, 168, 0.8], [594, 206, 0.72], [812, 264, 0.6]].map(([x, y, k]) => ojos(x, y, k, filo) + e(x - 40 * k, y + 5 * k, 7 * k, 9 * k, masa) + e(x + 24 * k, y + 5 * k, 7.4 * k, 9.4 * k, masa)).join("");
  s += f("M362 226C388 250 432 252 462 214C452 246 424 266 398 262C378 259 366 246 362 226Z", filo);
  guardar("halloween-trazo" + suf, 1000, 320, s);
}
function pascuasTrazo(suf, base, alt) {
  const s = picos("pt", [3, 0, 2, 1], ([c, , , h], i) => { let q = r(0, 0, 1000, 320, base); for (let y = 320 - h + 26, k = i; y < 330; k++) { const m = k % 3, H = [26, 34, 22][m]; if (m === 0) { q += r(0, y, 1000, H, alt); let d = ""; for (let x = c - 300; x < c + 340; x += 22) d += `M${x} ${y + H}l11 ${-H}l11 ${H}z`; q += f(d, PA.b); } if (m === 1) { let a = "", b = ""; for (let x = c - 300; x < c + 340; x += 34) { a += `M${x - 11} ${y + H / 2}a11 11 0 1 0 22 0a11 11 0 1 0 -22 0z`; b += `M${x + 11} ${y + H / 2}a6 6 0 1 0 12 0a6 6 0 1 0 -12 0z`; } q += f(a, PA.am) + f(b, PA.b); } if (m === 2) { let d = ""; for (let x = c - 300; x < c + 340; x += 8) d += (d ? "L" : "M") + x + " " + n(y + H / 2 + 7 * Math.sin(x / 8)); q += l(d, PA.am, 4); } q += r(0, y - 2, 1000, 3, PA.b); y += H; } return q; }, true, ["#1C0810", ".38"]) + l(PICOS.map((p) => cerro(p).replace(/L[\d.]+ 320L[\d.]+ 320Z$/, "")).join(""), PA.b, 2.6);
  guardar("pascuas-trazo" + suf, 1000, 320, s);
}

mayoEscena(); mayoCenefa();
mayoTrazo("", "#FBF0DA", "#7F97A6", "#1B3040", "#BFCED3"); mayoTrazo("-tinta", "#FFF6E2", "#7E7A6A", "#1B3040", "#8A5A12");
julioEscena(); julioCenefa();
julioTrazo("", "#F6E7CC", "#C2A79A", "#6E5968"); julioTrazo("-tinta", "#2A6A95", "#1A4668", "#0F2B42");
halloweenEscena(); halloweenCenefa();
halloweenTrazo("", "#2A0F1E", "#F59A35", ["#8A2C22", "#BC4A1C", "#E2701F", "#FFC765"]); halloweenTrazo("-tinta", "#381426", "#FFE3B0", ["#E2701F", "#D0561B", "#B8401A", "#FFE3B0"]);
pascuasEscena(); pascuasCenefa();
pascuasTrazo("", PA.n, PA.ro); pascuasTrazo("-tinta", PA.n, PA.ro);
console.log("fechas-escenas — listo");
