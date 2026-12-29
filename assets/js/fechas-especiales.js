/* ============================================================
   AChETIQ — Fechas especiales (fechas-especiales.js)
   ------------------------------------------------------------
   Viste el sitio en Navidad, Año Nuevo y otras fechas, y lo
   devuelve solo a su aspecto habitual. Ver docs/FECHAS_ESPECIALES.md.

   PARA CAMBIAR UNA FECHA, UN TEXTO O QUITAR UNA CELEBRACIÓN,
   ALCANZA CON EDITAR LA TABLA «FECHAS» DE ABAJO.

     desde / hasta  «MM-DD», ambos días incluidos; o relativo al
                    domingo de Pascua: «pascua-7», «pascua+1».
     titulo, texto         Saludo del Inicio. {anio} se reemplaza
                    por el año en curso y {edad} por los años que
                    cumple la asociación.
     pigmento       Fondo del saludo (clase en fechas-especiales.css).

   VISTA PREVIA, sin esperar al día: agregar a la dirección
     ?fecha=navidad        una celebración por su id
     ?fecha=2027-10-31     un día cualquiera
     ?fecha=ninguna        el sitio sin adornos
     ?fecha=hoy            volver a la fecha real
   La vista previa se conserva al navegar, sólo en esa pestaña.
   En el sitio de prueba hay además un selector siempre a la vista:
   lo gobierna SELECTOR_DE_PRUEBA, unas líneas más abajo.

   La hora es siempre la de Argentina. Fuera de las fechas el
   script no descarga nada más. Sin dependencias.
   ============================================================ */

(function (raiz) {
  'use strict';

  var FECHAS = [
    {
      id: 'anio-nuevo', nombre: 'Año Nuevo', desde: '01-01', hasta: '01-10',
      titulo: 'Feliz {anio}',
      texto: 'AChETIQ te desea un año con buenos finales y mejores comienzos.'
    },
    {
      id: 'pascuas', nombre: 'Pascuas', desde: 'pascua-7', hasta: 'pascua+1',
      titulo: 'Felices Pascuas',
      texto: 'AChETIQ te desea unas Pascuas en buena compañía.'
    },
    {
      id: 'mayo', nombre: '25 de Mayo', desde: '05-19', hasta: '05-25',
      titulo: '25 de Mayo',
      texto: 'Feliz Día de la Patria.'
    },
    {
      id: 'julio', nombre: '9 de Julio', desde: '07-03', hasta: '07-09',
      titulo: '9 de Julio',
      texto: 'Feliz Día de la Independencia.'
    },
    {
      id: 'halloween', nombre: 'Halloween', desde: '10-24', hasta: '10-31',
      titulo: 'Feliz Halloween',
      texto: 'Que lo único que dé miedo sea la sombra.'
    },
    {
      id: 'navidad', nombre: 'Navidad', desde: '12-08', hasta: '12-31',
      titulo: 'Felices fiestas',
      texto: 'AChETIQ te desea una feliz Navidad y un buen cierre de año.'
    }
  ];

  /* Días sin adornos aunque caigan dentro de una celebración:
     Día de la Memoria (24/3) y Día del Veterano y de los Caídos
     en la Guerra de Malvinas (2/4). */
  var SIN_ADORNOS = ['03-24', '04-02'];

  /* ┌─ SELECTOR DE FECHAS SIEMPRE A LA VISTA ───────────────────┐
     │ true   repositorio de prueba: se ve en cualquier dirección, │
     │        también al abrir la página desde un archivo.         │
     │ false  repositorio oficial.                                 │
     │ Segundo resguardo: en el dominio oficial, y en toda página  │
     │ cuya dirección canónica sea la oficial, no aparece solo     │
     │ aunque quede en true.                                       │
     └─────────────────────────────────────────────────────────────┘ */
  var SELECTOR_DE_PRUEBA = true;
  var DOMINIO_OFICIAL = 'achetiq.github.io';

  function esOficial(sitio, canonica) {
    var dominios = [String(sitio || '')];
    var m = /^https?:\/\/([^\/:?#]+)/i.exec(canonica || '');
    if (m) dominios.push(m[1]);
    return dominios.some(function (d) {
      d = d.toLowerCase().replace(/\.$/, '');
      return d === DOMINIO_OFICIAL || d.slice(-DOMINIO_OFICIAL.length - 1) === '.' + DOMINIO_OFICIAL;
    });
  }

  var FUNDACION = 2009;
  var DIA = 86400000;


  /* ─── Calendario ─────────────────────────────────────────── */

  function dos(n) { return (n < 10 ? '0' : '') + n; }

  function aTexto(ms) {
    var d = new Date(ms);
    return d.getUTCFullYear() + '-' + dos(d.getUTCMonth() + 1) + '-' + dos(d.getUTCDate());
  }

  /* «AAAA-MM-DD» de hoy en Argentina, sin importar dónde esté el
     reloj del visitante. Respaldo: UTC−3, sin horario de verano. */
  function hoyEnArgentina(ahora) {
    var t = ahora == null ? Date.now() : ahora;
    try {
      var p = {};
      new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Argentina/Cordoba', year: 'numeric', month: '2-digit', day: '2-digit'
      }).formatToParts(new Date(t)).forEach(function (x) { p[x.type] = x.value; });
      if (p.year && p.month && p.day) return p.year + '-' + p.month + '-' + p.day;
    } catch (_) { /* navegador sin zonas horarias */ }
    return aTexto(t - 3 * 3600000);
  }

  /* Domingo de Pascua del calendario gregoriano (algoritmo de
     Meeus, Jones y Butcher). */
  function pascua(anio) {
    var a = anio % 19, b = Math.floor(anio / 100), c = anio % 100;
    var d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
    var g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    var i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
    var m = Math.floor((a + 11 * h + 22 * l) / 451);
    var mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
    return anio + '-' + dos(mes) + '-' + dos(dia);
  }

  function limite(regla, anio) {
    var m = /^pascua([+-]\d+)?$/.exec(regla);
    if (m) return aTexto(Date.parse(pascua(anio)) + (Number(m[1]) || 0) * DIA);
    return anio + '-' + regla;
  }

  function celebracionDe(fecha) {
    if (SIN_ADORNOS.indexOf(fecha.slice(5)) !== -1) return null;
    var anio = Number(fecha.slice(0, 4));
    for (var i = 0; i < FECHAS.length; i++) {
      if (fecha >= limite(FECHAS[i].desde, anio) && fecha <= limite(FECHAS[i].hasta, anio)) return FECHAS[i];
    }
    return null;
  }

  /* Primer día de una celebración, a partir de `desde` (inclusive). */
  function proxima(c, desde) {
    var anio = Number(desde.slice(0, 4));
    if (desde <= limite(c.hasta, anio)) {
      var ini = limite(c.desde, anio);
      return ini > desde ? ini : desde;
    }
    return limite(c.desde, anio + 1);
  }

  function completar(texto, anio) {
    return String(texto || '').replace(/\{anio\}/g, anio).replace(/\{edad\}/g, anio - FUNDACION);
  }

  var api = {
    FECHAS: FECHAS, SIN_ADORNOS: SIN_ADORNOS, hoyEnArgentina: hoyEnArgentina, pascua: pascua,
    limite: limite, celebracionDe: celebracionDe, proxima: proxima, completar: completar,
    SELECTOR_DE_PRUEBA: SELECTOR_DE_PRUEBA, esOficial: esOficial
  };
  raiz.AChETIQFechas = api;
  if (typeof document === 'undefined') return;   /* pruebas en Node */


  /* ─── Qué día es, o cuál se está previsualizando ─────────── */

  var CLAVE = 'achetiq-vista-fecha';
  var canonica = document.querySelector('link[rel="canonical"]');
  var prueba = SELECTOR_DE_PRUEBA && !esOficial(location.hostname, canonica && canonica.getAttribute('href'));
  var real = hoyEnArgentina(), fecha, enVista, celebracion, anio;

  /* `pedido`: el id de una celebración, un día, «ninguna», o nada
     para la fecha real. */
  function situar(pedido) {
    var ninguna = pedido === 'ninguna';
    fecha = real; enVista = ninguna;
    if (/^\d{4}-\d{2}-\d{2}$/.test(pedido || '') && !isNaN(Date.parse(pedido))) { fecha = pedido; enVista = true; }
    FECHAS.forEach(function (c) { if (c.id === pedido) { fecha = proxima(c, real); enVista = true; } });
    celebracion = ninguna ? null : celebracionDe(fecha);
    anio = Number(fecha.slice(0, 4));
    api.hoy = fecha;
    api.enVista = enVista;
  }

  /* La vista previa vive en la pestaña; con el almacenamiento
     bloqueado, vale sólo la dirección. */
  function recordar(pedido) {
    try {
      if (pedido === 'hoy') sessionStorage.removeItem(CLAVE); else sessionStorage.setItem(CLAVE, pedido);
    } catch (_) { /* almacenamiento bloqueado */ }
  }

  (function leerVista() {
    var pedido = null;
    try { pedido = new URLSearchParams(location.search).get('fecha'); } catch (_) { /* sin parámetros */ }
    if (pedido) recordar(pedido);
    else { try { pedido = sessionStorage.getItem(CLAVE); } catch (_) { /* almacenamiento bloqueado */ } }
    situar(pedido);
  })();

  if (!celebracion && !enVista && !prueba) return;

  var BASE = raiz.AChETIQBase || { resolve: function (p) { return '/' + p; } };
  var html = document.documentElement;

  function el(tag, cls, texto) {
    var nodo = document.createElement(tag);
    if (cls) nodo.className = cls;
    if (texto != null) nodo.textContent = texto;
    return nodo;
  }


  /* ─── Adornos ────────────────────────────────────────────── */

  function guirnalda() {
    var c = el('div', 'fecha-cenefa');
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
  }

  /* La ilustración se inserta en línea para poder animarla desde la
     hoja de estilos: la política de seguridad no admite estilos
     embebidos. Es un archivo propio del sitio. */
  function escena(marco) {
    var archivo = BASE.resolve('assets/img/fechas/' + celebracion.id + '-escena.svg');
    Promise.resolve().then(function () { return fetch(archivo, { credentials: 'same-origin' }); })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(function (t) {
        var s = new DOMParser().parseFromString(t, 'image/svg+xml').documentElement;
        if (s.nodeName !== 'svg') throw new Error('SVG inválido');
        s.setAttribute('focusable', 'false');
        marco.appendChild(document.importNode(s, true));
      })
      .catch(function (e) {
        /* Página abierta desde un archivo, o lectura bloqueada: el mismo
           dibujo como imagen, quieto. */
        console.warn('[AChETIQ fechas]', e.message);
        var i = el('img', 'escena');
        i.alt = '';
        i.onerror = function () { marco.remove(); };
        i.src = archivo;
        marco.appendChild(i);
      });
  }

  function saludo() {
    var ancla = document.querySelector('.croma--apertura');   /* sólo existe en el Inicio */
    if (!ancla) return;
    var s = el('section', 'fecha-saludo');
    s.setAttribute('aria-labelledby', 'fecha-saludo-titulo');
    var caja = el('div', 'fecha-saludo__caja');
    var texto = el('div', 'fecha-saludo__texto');
    var h = el('h2', 'fecha-saludo__titulo');
    h.id = 'fecha-saludo-titulo';
    /* El año va aparte para componerlo como protagonista. */
    completar(celebracion.titulo.replace('{anio}', '\u0000'), anio).split('\u0000').forEach(function (parte, i) {
      if (i) {
        var a = el('span', 'fecha-saludo__anio');
        a.setAttribute('aria-hidden', 'true');
        String(anio).split('').forEach(function (d) { a.appendChild(el('span', null, d)); });
        h.appendChild(a);
        h.appendChild(el('span', 'sr-only', String(anio)));
      }
      if (parte) h.appendChild(document.createTextNode(parte));
    });
    texto.appendChild(h);
    texto.appendChild(el('p', 'fecha-saludo__bajada', completar(celebracion.texto, anio)));
    var marco = el('div', 'fecha-saludo__escena');
    marco.setAttribute('aria-hidden', 'true');
    caja.appendChild(texto);
    caja.appendChild(marco);
    s.appendChild(caja);
    /* Con movimiento permitido, la escena espera a entrar en pantalla.
       Si algo falla, queda el dibujo completo. */
    var anima = 'IntersectionObserver' in raiz && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (anima) s.classList.add('espera');
    ancla.insertAdjacentElement('afterend', s);
    if (anima) {
      var m = document.createElement('script');
      m.src = BASE.resolve('assets/js/fechas-movimiento.js');
      m.onerror = function () { s.classList.remove('espera'); };
      document.head.appendChild(m);
    }
    escena(marco);
  }


  /* ─── Selector de fechas para probar el sitio ────────────── */

  function panel() {
    var caja = el('div', 'fecha-vista');
    var rotulo = el('label', 'fecha-vista__rotulo', 'Ver fecha');
    rotulo.htmlFor = 'fecha-vista';
    var lista = el('select', 'fecha-vista__lista');
    lista.id = 'fecha-vista';
    function opcion(valor, texto) {
      var o = el('option', null, texto);
      o.value = valor;
      lista.appendChild(o);
    }
    var deHoy = celebracionDe(real);
    opcion('hoy', deHoy ? 'Hoy (' + deHoy.nombre + ')' : 'Hoy');
    FECHAS.forEach(function (c) { opcion(c.id, c.nombre); });
    opcion('ninguna', 'Sin adornos');
    lista.value = !enVista ? 'hoy' : celebracion ? celebracion.id : 'ninguna';
    lista.addEventListener('change', function () { cambiar(lista.value); });
    caja.appendChild(rotulo);
    caja.appendChild(lista);
    document.body.appendChild(caja);
  }

  function vestir() {
    if (!celebracion) { html.removeAttribute('data-fecha'); return; }
    html.setAttribute('data-fecha', celebracion.id);
    guirnalda();
    saludo();
  }

  /* Cambia en el lugar, sin recargar: así funciona también donde la
     dirección no se puede tocar. */
  function cambiar(pedido) {
    [].forEach.call(document.querySelectorAll('.fecha-cenefa, .fecha-saludo'), function (n) { n.remove(); });
    recordar(pedido);
    situar(pedido === 'hoy' ? null : pedido);
    vestir();
    try {
      var u = new URL(location.href);
      u.searchParams.set('fecha', pedido);
      history.replaceState(history.state, '', u.href);
    } catch (_) { /* dirección bloqueada: el cambio ya está hecho */ }
    var s = document.querySelector('.fecha-saludo');
    if (s) s.scrollIntoView({ block: 'center' });
  }

  function montar() {
    vestir();
    if (enVista || prueba) panel();
  }

  /* La hoja llega primero: sin ella los adornos no tendrían lugar. */
  var hoja = document.createElement('link');
  hoja.rel = 'stylesheet';
  hoja.href = BASE.resolve('assets/css/fechas-especiales.css');
  hoja.onload = montar;
  hoja.onerror = function () { if (enVista || prueba) panel(); };
  document.head.appendChild(hoja);
})(typeof window !== 'undefined' ? window : globalThis);
