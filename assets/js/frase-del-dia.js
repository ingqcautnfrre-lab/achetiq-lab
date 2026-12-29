/* ============================================================
   AChETIQ — Frase del día (frase-del-dia.js)
   ------------------------------------------------------------
   Pinta [data-frase] en Series Resueltas con una frase de
   data/frases.json. La misma para todos en un mismo día (fecha
   de Argentina) y distinta cada día hasta agotar la lista.
   «Otra frase» muestra una al azar que no se haya visto en la
   visita. Cómo sumar frases: docs/FRASES_DEL_DIA.md
   ============================================================ */
(function (raiz) {
  'use strict';

  var DIA = 86400000;

  /* Posición en la lista: días desde `inicio`, módulo la cantidad. */
  function indiceDe(fecha, inicio, total) {
    var d = Math.round((Date.parse(fecha) - Date.parse(inicio)) / DIA);
    return ((d % total) + total) % total;
  }

  raiz.AChETIQFrases = { indiceDe: indiceDe };
  if (typeof document === 'undefined') return;   /* pruebas en Node */

  var caja = document.querySelector('[data-frase]');
  if (!caja) return;

  var BASE = raiz.AChETIQBase || { resolve: function (p) { return '/' + p; } };
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var F = raiz.AChETIQFechas || {};
  var hoy = F.hoy || new Date(Date.now() - 3 * 3600000).toISOString().slice(0, 10);
  var datos, delDia, actual, vistas = {}, turno = 0;

  function el(tag, cls, texto) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (texto != null) n.textContent = texto;
    return n;
  }

  /* Ícono propio: flecha que gira. */
  function icono() {
    var ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('class', 'frase__icono');
    s.setAttribute('aria-hidden', 'true');
    ['M20 11a8 8 0 1 0-2.3 6.2', 'M20.5 4.5V11H14'].forEach(function (d) {
      var p = document.createElementNS(ns, 'path');
      p.setAttribute('d', d);
      s.appendChild(p);
    });
    return s;
  }

  var retrato = el('div', 'frase__retrato');
  var bureta = el('div', 'frase__bureta');
  var titulo = el('h2', 'frase__titulo');
  var cita = el('blockquote', 'frase__cita');
  var texto = el('p', 'frase__texto');
  var pie = el('footer', 'frase__pie');
  var autor = el('cite', 'frase__autor');
  var rol = el('span', 'frase__rol');
  var fuente = el('span', 'frase__fuente');
  var credito = el('p', 'frase__credito');
  var acciones = el('div', 'frase__acciones');
  var otra = el('button', 'frase__boton');
  var volver = el('button', 'frase__volver', 'Volver a la de hoy');

  function montar() {
    titulo.id = 'frase-titulo';
    caja.setAttribute('aria-labelledby', 'frase-titulo');
    retrato.setAttribute('aria-hidden', 'true');
    bureta.setAttribute('aria-hidden', 'true');
    cita.setAttribute('aria-live', 'polite');
    cita.setAttribute('aria-atomic', 'true');
    otra.type = volver.type = 'button';
    otra.appendChild(icono());
    otra.appendChild(el('span', null, 'Otra frase'));
    volver.hidden = true;
    [autor, rol, fuente].forEach(function (n) { pie.appendChild(n); });
    cita.appendChild(texto);
    cita.appendChild(pie);
    acciones.appendChild(otra);
    acciones.appendChild(volver);
    var cuerpo = el('div', 'frase__cuerpo');
    [titulo, cita, acciones, credito].forEach(function (n) { cuerpo.appendChild(n); });
    var ficha = el('div', 'frase__ficha');
    [retrato, bureta, cuerpo].forEach(function (n) { ficha.appendChild(n); });
    caja.textContent = '';
    caja.appendChild(ficha);
    otra.addEventListener('click', function () { otra.classList.toggle('es-girado'); mostrar(siguiente()); });
    volver.addEventListener('click', function () { mostrar(delDia); otra.focus(); });
    /* La bureta marca cuánto avanzó el año. */
    var anio = hoy.slice(0, 4), t0 = Date.parse(anio + '-01-01');
    bureta.style.setProperty('--avance', ((Date.parse(hoy) - t0) / DIA + 1) / ((Date.parse((Number(anio) + 1) + '-01-01') - t0) / DIA));
  }

  function siguiente() {
    var libres = datos.frases.map(function (_, i) { return i; }).filter(function (i) { return !vistas[i]; });
    if (!libres.length) { vistas = {}; vistas[actual] = 1; return siguiente(); }
    return libres[Math.floor(Math.random() * libres.length)];
  }

  function iniciales(nombre) {
    return nombre.replace(/\b(da|de|y)\b/g, '').split(/[\s.]+/).filter(Boolean).map(function (p) { return p[0]; }).join('').slice(0, 2).toUpperCase();
  }

  function pintar(i, img) {
    var f = datos.frases[i], a = datos.autores[f.autor];
    actual = i;
    vistas[i] = 1;
    titulo.textContent = i === delDia ? 'Frase del ' + Number(hoy.slice(8)) + ' de ' + MESES[Number(hoy.slice(5, 7)) - 1] : 'Otra frase';
    texto.textContent = '«' + f.texto.replace(/\.$/, '') + '»';
    texto.classList.toggle('es-larga', f.texto.length > 90);
    autor.textContent = a.nombre;
    rol.textContent = a.rol;
    /* Las del libro de Fogler no muestran su procedencia: queda en los datos. */
    fuente.textContent = [f.atribuida ? 'Atribuida' : '', f.fogler ? '' : f.fuente].filter(Boolean).join('. ');
    credito.textContent = img ? 'Retrato: ' + a.credito : '';
    retrato.textContent = '';
    retrato.appendChild(img || el('span', 'frase__iniciales', iniciales(a.nombre)));
    volver.hidden = i === delDia;
    caja.classList.remove('entra');
    void caja.offsetWidth;                        /* reinicia la animación */
    caja.classList.add('entra', 'lista');
    caja.removeAttribute('aria-busy');
  }

  /* El retrato se espera para que imagen y texto cambien juntos. */
  function mostrar(i) {
    var a = datos.autores[datos.frases[i].autor], t = ++turno;
    if (!a.retrato) return pintar(i, null);
    var img = new Image(320, 400), listo = false;
    function sigue(conImagen) { if (listo || t !== turno) return; listo = true; pintar(i, conImagen ? img : null); }
    img.alt = '';
    img.onload = function () { sigue(true); };
    img.onerror = function () { sigue(false); };
    img.src = BASE.resolve(a.retrato);
    setTimeout(function () { sigue(img.complete && img.naturalWidth > 0); }, 2500);
  }

  fetch(BASE.resolve('data/frases.json'), { credentials: 'same-origin' })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (j) {
      datos = j;
      delDia = indiceDe(hoy, j.inicio, j.frases.length);
      montar();
      mostrar(delDia);
    })
    .catch(function (e) { console.warn('[AChETIQ frases]', e.message); caja.remove(); });
})(typeof window !== 'undefined' ? window : globalThis);
