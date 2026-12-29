#!/usr/bin/env node
/**
 * series-publicar.mjs — página de una materia de Series Resueltas, desde la ficha de su guía.
 * Herramienta interna de publicación (no se sirve).
 *
 *   node scripts/series-publicar.mjs <materia> [<materia> …]     (sin argumentos: todas las que tienen ficha)
 *
 * Lo llama la rutina de guías (`.claude/guia -m <Materia> publicar --sitio <este repo>`, repositorio Series-Resueltas),
 * que antes escribe la guía, data/series-guias/<materia>.json (la ficha) y data/pigmentos-materias.json (los colores).
 * Se puede correr a mano: es idempotente. Genera, sin dependencias:
 *   · data/series-resueltas.json: cantidad de ejercicios, color y símbolo de la materia (conserva imagen, sigla, resumen
 *     e introducción de cada serie, que se escriben ahí a mano y son opcionales);
 *   · pages/recursos/series-resueltas/<materia>.html, con scripts/plantillas/series-materia.html;
 *   · la lista sin JavaScript de pages/recursos/series-resueltas.html;
 *   · assets/css/pigmentos-materias.css.
 * Después: npm run build (CSP, URL canónicas, JSON-LD, sitemap).
 *
 * Los PDF y Markdown de cada ejercicio (series-descargas.mjs) se ofrecen si existen; si la guía cambió desde que se
 * generaron, se avisa cuáles hay que rehacer.
 */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { BASE_URL } from "../site.config.mjs";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const r = (...p) => join(RAIZ, ...p);
const leer = (p) => JSON.parse(readFileSync(p, "utf8"));
const escribir = (p, t) => { if (!existsSync(p) || readFileSync(p, "utf8") !== t) writeFileSync(p, t); };
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const coma = (n, d) => n.toFixed(d).replace(".", ",");
const mb = (b) => (b >= 1e7 ? `${Math.round(b / 1e6)} MB` : `${coma(b / 1e6, b >= 1e6 ? 1 : 2)} MB`);
const enumerar = (xs, sep = ", ", fin = " y ") => (xs.length < 2 ? xs.join("") : xs.slice(0, -1).join(sep) + fin + xs.at(-1));
const minuscula = (t) => t.charAt(0).toLowerCase() + t.slice(1);
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

const FICHAS = r("data", "series-guias");
const DOCS = r("assets", "docs", "series-resueltas");
const CATALOGO = r("data", "series-resueltas.json");
const ids = process.argv.slice(2).length ? process.argv.slice(2)
  : readdirSync(FICHAS).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));

const ICONO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 4v11"></path><path d="m7 11 5 5 5-5"></path><path d="M5 20h14"></path></svg>';
const FLECHA = '<svg class="serie-ejercicios__descarga-flecha" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6"></path></svg>';
const NUEVA = '<span class="sr-only"> (se abre en una pestaña nueva)</span>';

function filaEjercicio(ficha, sigla, serie, ej) {
  const base = `../../../assets/docs/series-resueltas/${ficha.id}`;
  const nombre = `${sigla}_Serie_${serie.numero}_Ej_${/^\d+$/.test(ej.numero) ? ej.numero.padStart(2, "0") : ej.numero.replace(/[^\w-]+/g, "-")}`;
  const pdf = join(DOCS, ficha.id, `${ej.archivo}.pdf`), md = join(DOCS, ficha.id, `${ej.archivo}.md`);
  const formatos = [];
  if (existsSync(pdf)) formatos.push(`                  <li><a href="${base}/${ej.archivo}.pdf" download="${nombre}.pdf"><span class="serie-ejercicios__formato-titulo">Descargar PDF</span><span class="serie-ejercicios__formato-detalle">Versión completa, lista para imprimir · ${coma(statSync(pdf).size / 1e6, 2)} MB</span></a></li>\n`);
  if (existsSync(md)) formatos.push(`                  <li><a href="${base}/${ej.archivo}.md" download="${nombre}.md"><span class="serie-ejercicios__formato-titulo">Óptimo para IA</span><span class="serie-ejercicios__formato-detalle">Markdown con todo el ejercicio y las ecuaciones en LaTeX · ${Math.round(statSync(md).size / 1000)} KB</span></a></li>\n`);
  const descarga = formatos.length ? `              <details class="serie-ejercicios__descarga" name="descarga-ejercicio">
                <summary aria-label="Descargar el ejercicio ${esc(ej.numero)} de la Serie ${serie.numero}">${ICONO}<span class="serie-ejercicios__descarga-texto">Descargar</span>${FLECHA}</summary>
                <ul class="serie-ejercicios__formatos">
${formatos.join("")}                </ul>
              </details>
` : "";
  return `            <li class="serie-ejercicios__item${formatos.length ? "" : " serie-ejercicios__item--solo"}">
${descarga}              <a class="serie-ejercicios__link" href="${base}.html#${encodeURIComponent(ej.id)}" target="_blank" rel="noopener"><span class="serie-ejercicios__num">Ej. ${esc(ej.numero)}</span><span class="serie-ejercicios__titulo">${esc(ej.titulo)}</span>${NUEVA}<span class="serie-ejercicios__flecha" aria-hidden="true">→</span></a>
            </li>
`;
}

function seccionSeries(ficha, materia) {
  const hay = existsSync(join(DOCS, ficha.id)) && readdirSync(join(DOCS, ficha.id)).some((f) => f.endsWith(".pdf"));
  const nota = hay
    ? "Cada ejercicio se abre en la guía, en una pestaña nueva, o se descarga por separado con «Descargar», en dos formatos: PDF, con la versión completa lista para imprimir, o Markdown con las ecuaciones en LaTeX, óptimo para cargar en un asistente de IA."
    : "Cada ejercicio se abre en la guía, en una pestaña nueva.";
  const bloques = ficha.series.map((s) => {
    const propia = materia.series.find((x) => x.numero === s.numero) || {};
    const titulo = `Serie ${s.numero}${s.titulo ? ` — ${s.titulo}` : ""}`;
    return `      <!-- ── ${titulo.replace(" — ", " · ").replace(/--/g, "–")} -->
      <details class="serie" id="serie-${s.numero}">
        <summary class="serie__summary">
          <h2 class="serie__titulo">${esc(titulo)}</h2>
          <span class="serie__cuenta">${plural(s.ejercicios.length, "ejercicio", "ejercicios")}</span>
        </summary>

        <div class="serie__panel">
${propia.intro ? `          <p class="serie__intro">\n            ${esc(propia.intro)}\n          </p>\n\n` : ""}          <ol class="serie-ejercicios">
${s.ejercicios.map((e) => filaEjercicio(ficha, materia.sigla, s, e)).join("")}          </ol>
        </div>
      </details>
`;
  });
  return `    <section class="series-lista" aria-label="Series resueltas">

      <p class="series-lista__nota">
        ${nota}
      </p>

${bloques.join("\n")}
    </section>
`;
}

function consulta(ficha) {
  const guia = `../../../assets/docs/series-resueltas/${ficha.id}.html`;
  const items = [["temas", "Índice por tema"], ["nomenclatura", "Nomenclatura"], ["formulario", "Formulario del curso"]].filter(([k]) => ficha[k]);
  return `      <ul class="series-consulta__lista">
${items.map(([k, t]) => `        <li><a href="${guia}#${k}" target="_blank" rel="noopener">${t}${NUEVA}</a></li>\n`).join("")}      </ul>
`;
}

const catalogo = existsSync(CATALOGO) ? leer(CATALOGO) : [];
const colores = leer(r("data", "pigmentos-materias.json"));
const plantilla = readFileSync(r("scripts", "plantillas", "series-materia.html"), "utf8");
const ANIO = { I: 1, II: 2, III: 3, IV: 4, V: 5 };

for (const id of ids) {
  const ficha = leer(join(FICHAS, `${id}.json`));
  let m = catalogo.find((x) => x.id === id);
  if (!m) catalogo.push((m = { id }));
  const previas = m.series || [], imagen = `assets/img/materias/${id}.webp`;
  Object.assign(m, {
    nombre: ficha.nombre, anio: m.anio || ANIO[ficha.nivel] || null, numero: ficha.numero, simbolo: ficha.simbolo, pigmento: ficha.pigmento,
    sigla: m.sigla || ficha.nombre.split(/\s+/).filter((p) => /^[A-ZÁÉÍÓÚ]/.test(p)).map((p) => p.normalize("NFD")[0]).join("") || ficha.simbolo,
    href: `pages/recursos/series-resueltas/${id}`,
    series: ficha.series.map((s) => ({ ...(previas.find((p) => p.numero === s.numero) || {}), numero: s.numero, titulo: s.titulo, ejercicios: s.ejercicios.length })),
  });
  if (!m.imagen && existsSync(r(imagen))) m.imagen = imagen;
  const total = ficha.series.reduce((a, s) => a + s.ejercicios.length, 0);
  const datos = {
    id, nombre: esc(ficha.nombre), numero: ficha.numero, simbolo: ficha.simbolo, pigmento: ficha.pigmento, sigla: m.sigla, forma: ficha.simbolo.length > 2 ? " elemento-materia--sigla" : "",
    url: `${BASE_URL.replace(/\/+$/, "")}/pages/recursos/series-resueltas/${id}`,
    guia: `../../../assets/docs/series-resueltas/${id}.html`,
    resumen: esc(enumerar(m.series.map((s) => (s.resumen || s.titulo) ? `Serie ${s.numero}, ${s.resumen || minuscula(s.titulo)}` : `Serie ${s.numero}`), "; ", ", y ")),
    rotulo: (ficha.series.length === 1 ? "Serie " : "Series ") + enumerar(ficha.series.map((s) => String(s.numero))),
    cantidad: plural(total, "ejercicio", "ejercicios"), peso: mb(statSync(join(DOCS, `${id}.html`)).size),
    series: seccionSeries(ficha, m), consulta: consulta(ficha),
  };
  const pagina = plantilla.replace(/\{\{(\w+)\}\}\n?/g, (todo, k) => {
    if (!(k in datos)) throw new Error(`La plantilla pide {{${k}}}, que la ficha no trae.`);
    return ["series", "consulta"].includes(k) ? datos[k] : datos[k] + (todo.endsWith("\n") ? "\n" : "");
  });
  escribir(r("pages", "recursos", "series-resueltas", `${id}.html`), pagina);
  const registro = join(DOCS, id, "huellas.json"), hechas = existsSync(registro) ? leer(registro) : {};
  const rehacer = ficha.series.flatMap((s) => s.ejercicios).filter((e) => hechas[e.archivo] !== e.huella || !existsSync(join(DOCS, id, `${e.archivo}.pdf`)));
  console.log(`${ficha.nombre}: ${datos.rotulo}, ${datos.cantidad}, ${datos.peso}`);
  if (rehacer.length) console.log(`  Descargas por rehacer (node scripts/series-descargas.mjs ${id}): ${rehacer.map((e) => e.archivo).join(", ")}`);
}

catalogo.sort((a, b) => (a.anio || 99) - (b.anio || 99) || (a.numero || 99) - (b.numero || 99));
escribir(CATALOGO, JSON.stringify(catalogo, null, 2) + "\n");

// Lista sin JavaScript del índice de materias
const HUB = r("pages", "recursos", "series-resueltas.html");
const lista = catalogo.map((m) => `            <li><a href="./series-resueltas/${m.id}">${esc(m.nombre)} — ${m.series.length === 1 ? "Serie" : "Series"} ${esc(enumerar(m.series.map((s) => s.resumen || s.titulo ? `${s.numero} (${s.resumen || minuscula(s.titulo)})` : String(s.numero))))}</a></li>\n`).join("");
escribir(HUB, readFileSync(HUB, "utf8").replace(/(<ul class="series-resueltas-noscript">\n)[\s\S]*?(\s*<\/ul>)/, (_, a, b) => a + lista.replace(/\n$/, "") + b));

// Colores de las materias: mismas variables --p-* que las clases .pigmento--* de portada.css
const css = Object.entries(colores.pigmentos).map(([k, c]) => `.pigmento-materia--${k} {
  --p-velo: ${c.suave}; --p-claro: ${c.medio}; --p-luz: ${c.claro}; --p-medio: ${c.acento};
  --p-pleno: ${c.acento}; --p-hondo: ${c.profundo}; --p-tinta: #FFFFFF; --p-tinta-suave: ${c.medio};
}`).join("\n");
escribir(r("assets", "css", "pigmentos-materias.css"), `/* ============================================================
   AChETIQ — Color de cada materia (pigmentos-materias.css)
   Generado por scripts/series-publicar.mjs desde
   data/pigmentos-materias.json: no editar a mano. Cada clase
   define las mismas variables --p-* que .pigmento--* (portada.css
   §1). Todos los pigmentos tienen igual luminosidad, de modo que
   el contraste es el mismo en cualquiera (AA o mejor).
   ============================================================ */
${css}
`);
