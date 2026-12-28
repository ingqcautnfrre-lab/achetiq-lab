/* ============================================================
   Comparador «Antes | Después» — herramienta de revisión.
   Se quita con `npm run comparador:quitar` (scripts/comparador.mjs).
   ------------------------------------------------------------
   Lleva a la MISMA página en la otra versión del sitio y la deja en
   la misma sección, para comparar tramo por tramo.
     · Clic en «Antes» o «Después», o Alt + Mayús + A.
     · «×» oculta el botón en la pestaña actual; Alt + Mayús + C
       lo devuelve (o abrir el sitio en otra pestaña).
   ============================================================ */
(function () {
  'use strict';

  var base = window.AChETIQBase && window.AChETIQBase.root;
  if (!base) return;

  var enAntes = /\/antes\/$/.test(base);
  var raiz = enAntes ? base.replace(/antes\/$/, '') : base;
  var CLAVE = 'achetiq-comparador';
  var OCULTO = 'achetiq-comparador-oculto';

  function guardar(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } }
  function leer(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function borrar(k) { try { sessionStorage.removeItem(k); } catch (e) { /* ídem */ } }

  function destino(antes) {
    var rel = location.href.split('#')[0].slice(base.length);
    return raiz + (antes ? 'antes/' : '') + rel + location.hash;
  }

  /* ── Posición: sección visible + avance dentro de ella ─────── */
  function anclas() {
    return Array.prototype.slice.call(document.querySelectorAll('main h1, main h2[id], .cta-final h2[id]'))
      .filter(function (el) { return el.offsetParent !== null; });
  }
  function arriba(el) { return el.getBoundingClientRect().top + window.scrollY; }

  function recordar() {
    var y = window.scrollY, marca = null, sig = null;
    anclas().forEach(function (el) {
      if (arriba(el) - 160 <= y) marca = el; else if (!sig) sig = el;
    });
    var fin = sig ? arriba(sig) : document.documentElement.scrollHeight;
    guardar(CLAVE, JSON.stringify({
      id: marca ? (marca.id || 'h1') : '',
      parte: marca ? Math.min(1, Math.max(0, (y + 160 - arriba(marca)) / Math.max(1, fin - arriba(marca)))) : 0,
      y: y
    }));
  }

  function reponer(d) {
    if (!d.id) { window.scrollTo({ top: d.y, behavior: 'instant' }); return; }
    var lista = anclas();
    var i = lista.findIndex(function (el) { return (el.id || 'h1') === d.id; });
    if (i < 0) return;
    var a = arriba(lista[i]);
    var b = lista[i + 1] ? arriba(lista[i + 1]) : document.documentElement.scrollHeight;
    window.scrollTo({ top: Math.max(0, a - 160 + d.parte * (b - a)), behavior: 'instant' });
  }

  var guardado = leer(CLAVE);
  if (guardado) {
    borrar(CLAVE);
    try {
      var d = JSON.parse(guardado), libre = true;
      ['wheel', 'touchstart', 'keydown'].forEach(function (ev) {
        window.addEventListener(ev, function () { libre = false; }, { once: true, passive: true });
      });
      /* Varias pasadas: parte del contenido llega por fetch. */
      [0, 250, 900].forEach(function (ms) {
        window.setTimeout(function () { if (libre) reponer(d); }, ms);
      });
    } catch (e) { /* dato ajeno: se ignora */ }
  }

  function ir(antes) {
    if (antes === enAntes) return;
    recordar();
    location.href = destino(antes);
  }

  /* ── Botón ─────────────────────────────────────────────────── */
  var caja = document.createElement('div');
  caja.className = 'dev-comparador';
  caja.setAttribute('role', 'group');
  caja.setAttribute('aria-label', 'Comparar versiones del sitio (herramienta de desarrollo)');

  function opcion(texto, antes) {
    var a = document.createElement('a');
    a.className = 'dev-comparador__opcion';
    a.textContent = texto;
    a.href = destino(antes);
    if (antes === enAntes) a.setAttribute('aria-current', 'true');
    a.addEventListener('click', function (ev) {
      if (ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
      ev.preventDefault();
      ir(antes);
    });
    return a;
  }
  var x = document.createElement('button');
  x.type = 'button';
  x.className = 'dev-comparador__cerrar';
  x.setAttribute('aria-label', 'Ocultar el comparador en esta pestaña');
  x.textContent = '×';
  x.addEventListener('click', function () { guardar(OCULTO, '1'); caja.hidden = true; });

  caja.appendChild(opcion('Antes', true));
  caja.appendChild(opcion('Después', false));
  caja.appendChild(x);
  caja.hidden = leer(OCULTO) === '1';
  document.body.appendChild(caja);

  document.addEventListener('keydown', function (ev) {
    if (!ev.altKey || !ev.shiftKey) return;
    if (ev.code === 'KeyA') { ev.preventDefault(); ir(!enAntes); }
    if (ev.code === 'KeyC') { ev.preventDefault(); borrar(OCULTO); caja.hidden = false; }
  });
})();
