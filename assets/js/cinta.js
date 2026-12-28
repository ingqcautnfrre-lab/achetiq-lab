/* ============================================================
   AChETIQ — Cinta de fotografías (portada y páginas de gabinete)
   ------------------------------------------------------------
   La cinta se desplaza sola, en ciclo continuo, a la velocidad de
   la versión anterior del sitio (≈ 60 px/s). Al pulsar una
   fotografía, la cinta se detiene y la imagen se amplía; al
   cerrarla, retoma desde donde estaba.

   El movimiento opera sobre un scroller NATIVO: el arrastre táctil,
   la rueda y las flechas siguen disponibles, y la marcha espera a
   que el gesto termine. Detienen la cinta:
     · una fotografía ampliada;
     · el botón de pausa (WCAG 2.2.2: todo movimiento automático de
       más de 5 s necesita un mecanismo para detenerlo);
     · el foco de teclado dentro de la cinta;
     · quedar fuera de la pantalla o en una pestaña oculta.
   Con prefers-reduced-motion no hay marcha automática: queda la
   cinta manual con sus flechas. Sin JavaScript, también.
   ============================================================ */
(function () {
  'use strict';

  var cinta = document.querySelector('[data-cinta]');
  if (!cinta) return;

  var VELOCIDAD = 60;   /* px por segundo */
  var REPOSO = 1400;    /* ms sin desplazamiento manual antes de retomar */

  var pista = cinta.querySelector('[data-cinta-pista]');
  var ant = cinta.querySelector('[data-cinta-anterior]');
  var sig = cinta.querySelector('[data-cinta-siguiente]');
  var pausa = cinta.querySelector('[data-cinta-pausa]');
  var originales = Array.prototype.slice.call(pista.children);
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)');
  var SVG = 'http://www.w3.org/2000/svg';

  function icono(trazos) {
    var svg = document.createElementNS(SVG, 'svg');
    var at = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'square', 'aria-hidden': 'true', focusable: 'false' };
    Object.keys(at).forEach(function (k) { svg.setAttribute(k, at[k]); });
    trazos.forEach(function (d) {
      var p = document.createElementNS(SVG, 'path');
      p.setAttribute('d', d);
      svg.appendChild(p);
    });
    return svg;
  }

  function boton(clase, rotulo, trazos) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = clase;
    b.setAttribute('aria-label', rotulo);
    b.appendChild(icono(trazos));
    return b;
  }

  /* ── Fotografías: cada una pasa a ser un botón que la amplía ── */
  var fotos = originales.map(function (li, i) {
    var img = li.querySelector('img');
    var dato = {
      src: img.getAttribute('src'),
      alt: img.alt,
      ancho: img.getAttribute('width'),
      alto: img.getAttribute('height'),
      titulo: li.querySelector('.cinta__titulo').textContent,
      evento: li.querySelector('.cinta__evento').textContent
    };
    var b = boton('cinta__foto', 'Ampliar fotografía: ' + dato.titulo + ', ' + dato.evento, ['M12 6v12', 'M6 12h12']);
    b.setAttribute('data-foto', String(i));
    b.setAttribute('aria-haspopup', 'dialog');
    img.parentNode.insertBefore(b, img);
    b.insertBefore(img, b.firstChild);
    return dato;
  });

  /* ── Ciclo: una copia de la serie a cada lado de la original ── */
  function copia() {
    return originales.map(function (li) {
      var c = li.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      c.querySelector('button').tabIndex = -1;
      c.querySelector('img').alt = '';
      return c;
    });
  }
  var ciclica = false;
  var copias = [];
  function montarCiclo() {
    if (ciclica) return;
    var antes = copia(), despues = copia();
    antes.forEach(function (c) { pista.insertBefore(c, originales[0]); });
    despues.forEach(function (c) { pista.appendChild(c); });
    copias = antes.concat(despues);
    ciclica = true;
    cinta.classList.add('cinta--ciclica');
    pista.scrollLeft = vuelta();
  }
  function desmontarCiclo() {
    if (!ciclica) return;
    var x = pista.scrollLeft % vuelta();
    copias.forEach(function (c) { c.remove(); });
    copias = [];
    ciclica = false;
    cinta.classList.remove('cinta--ciclica');
    pista.scrollLeft = x;
  }
  /* Ancho de una serie completa. */
  function vuelta() {
    return ciclica ? originales[0].offsetLeft - pista.firstElementChild.offsetLeft : Infinity;
  }

  /* ── Marcha ─────────────────────────────────────────────────── */
  var x = 0, previo = 0, cuadro = 0;
  var pausada = false, ampliada = false, visible = true, conFoco = false, tocando = false;
  var hasta = 0;   /* instante en que termina la espera por uso manual */

  function puedeMarchar() {
    return ciclica && !pausada && !ampliada && visible && !conFoco && !tocando;
  }

  function paso(t) {
    cuadro = 0;
    if (!puedeMarchar()) { previo = 0; return; }
    if (t < hasta) {
      previo = 0;
    } else {
      if (!previo) {
        x = pista.scrollLeft;
      } else {
        /* Tope de 50 ms: al volver de una pestaña oculta no salta. */
        x += VELOCIDAD * Math.min(t - previo, 50) / 1000;
      }
      previo = t;
      var w = vuelta();
      if (x >= 2 * w) x -= w; else if (x < w) x += w;
      pista.scrollLeft = Math.round(x);
    }
    cuadro = window.requestAnimationFrame(paso);
  }
  function marchar() {
    if (!cuadro && puedeMarchar()) { previo = 0; cuadro = window.requestAnimationFrame(paso); }
  }
  function esperar() { hasta = window.performance.now() + REPOSO; }

  /* Uso manual: la marcha cede y vuelve cuando la cinta queda quieta. */
  pista.addEventListener('touchstart', function () { tocando = true; }, { passive: true });
  ['touchend', 'touchcancel'].forEach(function (ev) {
    pista.addEventListener(ev, function () { tocando = false; esperar(); marchar(); }, { passive: true });
  });
  pista.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) esperar();
  }, { passive: true });
  pista.addEventListener('pointerdown', function (e) {
    /* Arrastre de la barra de desplazamiento con el ratón. */
    if (e.pointerType === 'mouse' && e.target === pista) esperar();
  });
  pista.addEventListener('scroll', function () {
    /* La inercia táctil sigue moviendo la cinta después de soltarla. */
    if (window.performance.now() < hasta) esperar();
  }, { passive: true });

  cinta.addEventListener('focusin', function (e) {
    if (pista.contains(e.target) && e.target.matches(':focus-visible')) conFoco = true;
  });
  cinta.addEventListener('focusout', function (e) {
    if (!pista.contains(e.relatedTarget)) { conFoco = false; marchar(); }
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entradas) {
      visible = entradas[entradas.length - 1].isIntersecting;
      marchar();
    }, { rootMargin: '120px 0px' }).observe(cinta);
  }

  /* ── Mandos ─────────────────────────────────────────────────── */
  function mover(sentido) {
    esperar();
    var ancla = pista.firstElementChild.offsetLeft;
    var lis = Array.prototype.slice.call(pista.children);
    var aqui = pista.scrollLeft;
    var w = vuelta();
    if (ciclica) {
      /* Deja margen a ambos lados antes de moverse. */
      if (aqui >= 2 * w) aqui -= w; else if (aqui < w) aqui += w;
      pista.scrollLeft = aqui;
    }
    var destinos = lis.map(function (li) { return li.offsetLeft - ancla; });
    var destino = sentido > 0
      ? destinos.find(function (d) { return d > aqui + 8; })
      : destinos.filter(function (d) { return d < aqui - 8; }).pop();
    if (destino === undefined) destino = sentido > 0 ? pista.scrollWidth : 0;
    pista.scrollTo({ left: destino, behavior: calmo.matches ? 'auto' : 'smooth' });
  }
  ant.addEventListener('click', function () { mover(-1); });
  sig.addEventListener('click', function () { mover(1); });

  pausa.addEventListener('click', function () {
    pausada = !pausada;
    pausa.classList.toggle('es-pausada', pausada);
    pausa.setAttribute('aria-label', pausada ? 'Reanudar el desplazamiento' : 'Detener el desplazamiento');
    hasta = 0;
    marchar();
  });

  /* ── Fotografía ampliada (<dialog> modal) ───────────────────── */
  var visor = document.createElement('dialog');
  visor.className = 'visor';
  /* El visor vive fuera de la sección: hereda de ella su pigmento. */
  var franja = cinta.closest('[class*="pigmento--"]');
  var pigmento = franja && franja.className.match(/pigmento--[\w-]+/);
  if (pigmento) visor.classList.add(pigmento[0]);
  visor.setAttribute('aria-label', 'Fotografía ampliada');
  var figura = document.createElement('figure');
  figura.className = 'visor__figura';
  var grande = document.createElement('img');
  grande.className = 'visor__foto';
  var pie = document.createElement('figcaption');
  pie.className = 'visor__pie';
  var pTitulo = document.createElement('span');
  pTitulo.className = 'visor__titulo';
  var pEvento = document.createElement('span');
  var pCuenta = document.createElement('span');
  pCuenta.className = 'visor__cuenta';
  pie.append(pTitulo, pEvento, pCuenta);
  pie.setAttribute('aria-live', 'polite');
  figura.append(grande, pie);
  var cerrarB = boton('cinta__boton visor__cerrar', 'Cerrar la fotografía ampliada', ['M6 6l12 12', 'M18 6L6 18']);
  var antB = boton('cinta__boton visor__anterior', 'Fotografía anterior', ['M20 12H5', 'm11 6-6 6 6 6']);
  var sigB = boton('cinta__boton visor__siguiente', 'Fotografía siguiente', ['M4 12h15', 'm13 6 6 6-6 6']);
  visor.append(cerrarB, figura, antB, sigB);
  document.body.appendChild(visor);

  var cual = 0, origen = null, cerrando = false, conPuntero = false;

  function mostrar(i) {
    cual = (i + fotos.length) % fotos.length;
    var f = fotos[cual];
    grande.width = f.ancho;
    grande.height = f.alto;
    if (grande.getAttribute('src') !== f.src) {
      grande.classList.add('esta-cargando');
      grande.src = f.src;
      if (grande.complete) grande.classList.remove('esta-cargando');
    }
    grande.alt = f.alt;
    pTitulo.textContent = f.titulo;
    pEvento.textContent = f.evento;
    pCuenta.textContent = (cual + 1) + ' de ' + fotos.length;
    /* Adelanta las vecinas para que anterior/siguiente sea inmediato. */
    [cual + 1, cual - 1 + fotos.length].forEach(function (n) {
      new Image().src = fotos[n % fotos.length].src;
    });
  }
  grande.addEventListener('load', function () { grande.classList.remove('esta-cargando'); });

  /* La fotografía crece desde su lugar en la cinta, y vuelve a él. */
  function trayecto(desde) {
    var a = desde.getBoundingClientRect(), b = grande.getBoundingClientRect();
    if (!a.width || !b.width) return null;
    var k = Math.max(a.width / b.width, a.height / b.height);
    return 'translate(' + ((a.left + a.width / 2) - (b.left + b.width / 2)) + 'px,' +
      ((a.top + a.height / 2) - (b.top + b.height / 2)) + 'px) scale(' + k + ')';
  }

  function abrir(b) {
    origen = b.querySelector('img');
    ampliada = true;
    mostrar(Number(b.getAttribute('data-foto')));
    visor.classList.remove('se-va');
    visor.showModal();
    var t = calmo.matches ? null : trayecto(origen);
    if (t && grande.animate) {
      grande.animate([{ transform: t, opacity: 0.4 }, { transform: 'none', opacity: 1 }],
        { duration: 420, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
    }
  }

  function cerrar() {
    if (cerrando || !visor.open) return;
    var mismo = origen && Number(origen.parentNode.getAttribute('data-foto')) === cual;
    var t = (calmo.matches || !mismo) ? null : trayecto(origen);
    if (!t || !grande.animate) { visor.close(); return; }
    cerrando = true;
    visor.classList.add('se-va');
    var fin = function () { cerrando = false; visor.close(); };
    grande.animate([{ transform: 'none', opacity: 1 }, { transform: t, opacity: 0 }],
      { duration: 240, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' })
      .finished.then(function (an) { fin(); an.cancel(); }, fin);
  }

  visor.addEventListener('close', function () {
    ampliada = false;
    hasta = 0;
    /* El diálogo devuelve el foco a la fotografía. Con teclado, la cinta
       espera ahí; con ratón o dedo, retoma la marcha enseguida. */
    if (conPuntero) { conFoco = false; origen.parentNode.blur(); }
    marchar();
  });
  visor.addEventListener('cancel', function (e) {
    if (e.cancelable) { e.preventDefault(); cerrar(); }
  });
  cerrarB.addEventListener('click', cerrar);
  antB.addEventListener('click', function () { mostrar(cual - 1); });
  sigB.addEventListener('click', function () { mostrar(cual + 1); });
  visor.addEventListener('click', function (e) {
    /* Fuera de la fotografía, del pie y de los botones: cerrar. */
    if (e.target === visor || e.target === figura) cerrar();
  });
  visor.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') mostrar(cual - 1);
    else if (e.key === 'ArrowRight') mostrar(cual + 1);
  });
  var tx = null;
  visor.addEventListener('touchstart', function (e) {
    tx = e.touches.length === 1 ? e.touches[0].clientX : null;
  }, { passive: true });
  visor.addEventListener('touchend', function (e) {
    if (tx === null) return;
    var d = e.changedTouches[0].clientX - tx;
    tx = null;
    if (Math.abs(d) > 48) mostrar(cual + (d < 0 ? 1 : -1));
  }, { passive: true });

  pista.addEventListener('click', function (e) {
    var b = e.target.closest('.cinta__foto');
    if (b) { conPuntero = e.detail > 0; abrir(b); }
  });

  /* ── Arranque y cambios de preferencia ──────────────────────── */
  function segunPreferencia() {
    if (calmo.matches) desmontarCiclo(); else montarCiclo();
    pausa.hidden = calmo.matches;
    marchar();
  }
  if (calmo.addEventListener) calmo.addEventListener('change', segunPreferencia);
  segunPreferencia();
})();
