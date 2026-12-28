#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────────────────
// Comparador «Antes | Después» — herramienta de revisión, NO va a producción.
//
//   npm run comparador:poner    Genera antes/ (copia congelada del sitio
//                               previo al rediseño, tomada de git) y agrega el
//                               botón a todas las páginas de las dos versiones.
//   npm run comparador:quitar   Borra antes/ y assets/dev/ y retira el botón de
//                               todas las páginas. Es lo que hay que correr
//                               antes de publicar.
//
// La versión anterior es una copia real y navegable, no una captura: mismo HTML,
// CSS, JS y datos del commit REF. Sólo comparte con la versión nueva las imágenes
// y los documentos (assets/img, assets/docs, docs), para no duplicar su peso.
// Sus páginas llevan `noindex` y no entran en el sitemap.
// Sin dependencias. Idempotente.
// ─────────────────────────────────────────────────────────────────────────
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

/** Último commit de main antes del rediseño. */
const REF = "cc7ba5bc01412659bde0865ed74029ca8a969381";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ANTES = join(ROOT, "antes");
const DEV = join(ROOT, "assets", "dev");

const INI = "<!-- DEV:COMPARADOR — quitar con `npm run comparador:quitar` -->";
const FIN = "<!-- /DEV:COMPARADOR -->";
const REGION = /[ \t]*<!-- DEV:COMPARADOR[\s\S]*?<!-- \/DEV:COMPARADOR -->\n?/;

const git = (...a) => execFileSync("git", a, { cwd: ROOT, maxBuffer: 1 << 28 });

function paginas(dir) {
  const out = [];
  for (const e of readdirSync(dir).sort()) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) out.push(...paginas(p));
    else if (e.endsWith(".html")) out.push(p);
  }
  return out;
}

/** Agrega el botón antes de </body>. `subir` lleva a la raíz del repositorio. */
function conBoton(html, subir) {
  const bloque =
    `  ${INI}\n` +
    `  <link rel="stylesheet" href="${subir}assets/dev/comparador.css">\n` +
    `  <script src="${subir}assets/dev/comparador.js" defer></script>\n` +
    `  ${FIN}\n`;
  return html.replace(REGION, "").replace(/\n?<\/body>/, `\n${bloque}</body>`);
}

const profundidad = (abs, base) =>
  relative(base, abs).split(sep).length - 1;

function quitarBotones() {
  let n = 0;
  for (const f of [join(ROOT, "index.html"), ...paginas(join(ROOT, "pages"))]) {
    const a = readFileSync(f, "utf8");
    const b = a.replace(REGION, "");
    if (a !== b) { writeFileSync(f, b); n++; }
  }
  return n;
}

function generarAntes() {
  rmSync(ANTES, { recursive: true, force: true });
  const lista = git("ls-tree", "-r", "--name-only", REF).toString().split("\n").filter(Boolean);
  const hojas = new Set();
  const htmls = lista.filter((f) => f === "index.html" || /^pages\/.*\.html$/.test(f));
  const texto = (f) => git("show", `${REF}:${f}`).toString("utf8");

  // Rutas a recursos compartidos: un nivel más arriba que en el original.
  const COMPARTIDO =
    /(?<=["'\s,(])((?:\.\/)?)((?:\.\.\/)*)(?=(?:assets\/(?:img|docs)\/|docs\/|favicon\.|icon-\d|apple-touch-icon|site\.webmanifest))/g;

  const escribir = (rel, datos) => {
    const p = join(ANTES, rel);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, datos);
  };

  for (const f of htmls) {
    let h = texto(f);
    for (const m of h.matchAll(/rel="stylesheet" href="(?:\.\/|(?:\.\.\/)+)([^"]+)"/g)) hojas.add(m[1]);
    h = h
      .replace(COMPARTIDO, (_, _p, subidas) => `../${subidas}`)
      .replace(/(<meta name="viewport"[^>]*>\n)/, `$1  <meta name="robots" content="noindex, nofollow">\n`)
      .replace(/[ \t]*<!-- SEO:JSON-LD[\s\S]*?<!-- \/SEO:JSON-LD -->\n?/, "");
    escribir(f, conBoton(h, "../" + "../".repeat(f.split("/").length - 1)));
  }
  for (const f of hojas) {
    escribir(f, texto(f).replace(/url\((['"]?)\.\.\/img\//g, "url($1../../../assets/img/"));
  }
  for (const f of lista) {
    if (/^assets\/img\/hero\/2018-\d+\.webp$/.test(f)) escribir(f, git("show", `${REF}:${f}`));
    if (/^(partials\/(navbar|footer)\.html|data\/|assets\/fonts\/)/.test(f)) escribir(f, git("show", `${REF}:${f}`));
    if (/^assets\/js\/.*\.js$/.test(f)) {
      let j = texto(f);
      if (f.endsWith("/loader.js")) {
        j = j.replace(
          "return ROOT + p.replace(/^(\\.?\\/)+/, '');",
          "p = p.replace(/^(\\.?\\/)+/, '');\n    /* Copia «antes»: imágenes y documentos viven en la raíz del repositorio. */\n    if (/^(assets\\/(img|docs)|docs)\\//.test(p)) return ROOT.replace(/antes\\/$/, '') + p;\n    return ROOT + p;"
        );
        if (!j.includes("Copia «antes»")) throw new Error("No se pudo adaptar loader.js");
      }
      if (f.endsWith("/hero-carrousel.js")) {
        j = j.replace("'assets/img/hero/'", "'../assets/img/hero/'");
        /* La foto de 2018 cambió después de REF: «antes» lleva su propia copia de la anterior. */
        const k = j.replace("\"url('\" + HERO_BASE + base", "\"url('\" + (base === '2018' ? 'assets/img/hero/' : HERO_BASE) + base");
        if (k === j) throw new Error("No se pudo adaptar hero-carrousel.js");
        j = k;
      }
      escribir(f, j);
    }
  }
  return htmls.length;
}

const orden = process.argv[2];
if (orden === "poner") {
  if (!existsSync(join(DEV, "comparador.js"))) {
    console.error("Falta assets/dev/. Recuperarlo con: git checkout rediseno/cromatografia -- assets/dev");
    process.exit(1);
  }
  const n = generarAntes();
  for (const f of [join(ROOT, "index.html"), ...paginas(join(ROOT, "pages"))]) {
    writeFileSync(f, conBoton(readFileSync(f, "utf8"), profundidad(f, ROOT) ? "../".repeat(profundidad(f, ROOT)) : "./"));
  }
  console.log(`comparador — antes/ con ${n} páginas de ${REF}; botón agregado en las dos versiones.`);
} else if (orden === "quitar") {
  const n = quitarBotones();
  rmSync(ANTES, { recursive: true, force: true });
  rmSync(DEV, { recursive: true, force: true });
  console.log(`comparador — botón retirado de ${n} páginas; antes/ y assets/dev/ eliminados.`);
} else {
  console.error("Uso: node scripts/comparador.mjs poner|quitar");
  process.exit(1);
}
