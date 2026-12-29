/* ============================================================
   AChETIQ — Fechas especiales: movimiento (fechas-movimiento.js)
   ------------------------------------------------------------
   Lo pide fechas-especiales.js sólo en el Inicio, en fecha y
   con movimiento permitido. Una idea por fecha, que ocurre una
   vez al llegar el saludo a la pantalla y después descansa:
     25 de Mayo   la nube se corre y el sol recorre los arcos
     9 de Julio   la puerta se abre y entra la luz
     Halloween    la sombra crece, abre los ojos y mira al puntero
     Pascuas      el huevo gira y se frena; el puntero lo hace girar
     Año Nuevo    los fuegos estallan escalonados, su luz llega al
                  puente y al río, y las copas chocan
     Navidad      los adornos se mecen y se aquietan
   Tocar o hacer clic en el dibujo repite un gesto breve.
   Los tiempos están en fechas-especiales.css.
   ============================================================ */
(function () {
  'use strict';

  var saludo = document.querySelector('.fecha-saludo');
  if (!saludo) return;
  var marco = saludo.querySelector('.fecha-saludo__escena');
  var id = document.documentElement.getAttribute('data-fecha');
  var visible = false, entro = false, cuadro = 0, antes = 0;

  /* Todo lo continuo pasa por un solo ciclo, que se detiene solo
     cuando no queda nada por mover o el saludo sale de pantalla. */
  var mira = { x: 0, y: 0, dx: 0, dy: 0 };   /* actual y destino, de −1 a 1 */
  var pintar = null, giro = null;

  function ciclo(t) {
    cuadro = 0;
    if (!visible) { antes = 0; return; }
    var dt = Math.min(48, antes ? t - antes : 16), k = 1 - Math.exp(-dt / 130), sigue = false;
    antes = t;
    ['x', 'y'].forEach(function (e) {
      var d = mira['d' + e] - mira[e];
      if (Math.abs(d) > 0.002) { mira[e] += d * k; sigue = true; } else mira[e] = mira['d' + e];
    });
    if (giro) { if (giro(t)) sigue = true; }
    if (pintar) pintar();
    if (sigue) cuadro = requestAnimationFrame(ciclo); else antes = 0;
  }
  function pedir() { if (!cuadro && visible) cuadro = requestAnimationFrame(ciclo); }

  function mover(sel, fx, fy) {
    var n = marco.querySelector(sel);
    return function () { if (n) n.style.translate = (mira.x * fx).toFixed(2) + 'px ' + (mira.y * fy).toFixed(2) + 'px'; };
  }

  var ESCENAS = {
    /* Tres planos: los vecinos, la plaza y el cielo. */
    mayo: function () { var a = mover('.m-cerca', -7, 0), b = mover('.m-nubes', 5, 0); return function () { a(); b(); }; },
    halloween: function () {
      var p = [].slice.call(marco.querySelectorAll('.m-pupila'));
      return function () { p.forEach(function (n) { n.style.translate = (mira.x * 13).toFixed(2) + 'px ' + (mira.y * 7).toFixed(2) + 'px'; }); };
    },
    /* Proyección de un cuerpo de revolución: cada motivo guarda su
       ángulo y el radio de su banda. */
    pascuas: function () {
      var P = [].map.call(marco.querySelectorAll('.m-pieza'), function (n) {
        return { n: n, a: +n.getAttribute('data-a'), r: +n.getAttribute('data-r'), y: n.getAttribute('data-y'), v: n.getAttribute('visibility') !== 'hidden' };
      });
      var REPOSO = 0.12, VUELTA = 1.9, DURA = 2600, t0 = 0, extra = VUELTA, ultimo = null;
      giro = function (t) {
        if (!entro) return false;
        if (!t0) t0 = t;
        var u = Math.min(1, (t - t0) / DURA);
        extra = VUELTA * Math.pow(1 - u, 3);
        return u < 1;
      };
      return function () {
        var g = REPOSO - extra + mira.x * 0.5;
        if (ultimo !== null && Math.abs(g - ultimo) < 0.0005) return;
        ultimo = g;
        for (var i = 0; i < P.length; i++) {
          var p = P[i], c = Math.cos(p.a + g), v = c >= 0.03;
          if (v !== p.v) { p.n.setAttribute('visibility', v ? 'visible' : 'hidden'); p.v = v; }
          if (v) p.n.setAttribute('transform', 'translate(' + (p.r * Math.sin(p.a + g)).toFixed(2) + ' ' + p.y + ') scale(' + c.toFixed(4) + ' 1)');
        }
      };
    }
  };

  /* ─── Puntero y toque ────────────────────────────────────── */

  var arrastre = null;
  function destino(e) {
    var c = marco.getBoundingClientRect();
    mira.dx = Math.max(-1, Math.min(1, ((e.clientX - c.left) / c.width - 0.5) * 2));
    mira.dy = Math.max(-1, Math.min(1, ((e.clientY - c.top) / c.height - 0.5) * 2));
    pedir();
  }
  saludo.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'mouse') return destino(e);
    if (arrastre !== null && id === 'pascuas') { mira.dx = Math.max(-2.4, Math.min(2.4, (e.clientX - arrastre) / 90)); pedir(); }
  }, { passive: true });
  saludo.addEventListener('pointerleave', function () { arrastre = null; mira.dx = mira.dy = 0; pedir(); });
  marco.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse') { arrastre = e.clientX; if (id !== 'pascuas') destino(e); }
  }, { passive: true });
  ['pointerup', 'pointercancel'].forEach(function (ev) {
    marco.addEventListener(ev, function (e) { if (e.pointerType !== 'mouse') { arrastre = null; mira.dx = mira.dy = 0; pedir(); } });
  });

  var fin = 0;
  function toque() {
    if (!entro || saludo.classList.contains('entra')) return;
    clearTimeout(fin);
    saludo.classList.remove('toque');
    void saludo.offsetWidth;                 /* reinicia el gesto */
    saludo.classList.add('toque');
    fin = setTimeout(function () { saludo.classList.remove('toque'); }, 3200);
  }
  marco.addEventListener('click', toque);
  marco.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') toque(); });

  /* ─── Entrada ────────────────────────────────────────────── */

  function preparar() {
    if (!pintar && ESCENAS[id] && marco.firstElementChild) { pintar = ESCENAS[id](); pintar(); }
  }
  function entrar() {
    if (entro || !visible || (marco.isConnected && !marco.firstElementChild)) return;
    entro = true;
    /* Dos cuadros: el dibujo recién insertado tiene que pintarse en su
       posición de partida para que la transición exista. */
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      void saludo.offsetWidth;
      saludo.classList.add('entra');
      saludo.classList.remove('espera');
      setTimeout(function () { saludo.classList.remove('entra'); }, 5200);
      pedir();
    }); });
  }

  new IntersectionObserver(function (es) {
    visible = es[es.length - 1].intersectionRatio >= 0.35 || (visible && es[es.length - 1].isIntersecting);
    saludo.classList.toggle('fuera', !es[es.length - 1].isIntersecting);
    preparar();
    entrar();
    if (visible) pedir();
  }, { threshold: [0, 0.35] }).observe(saludo);

  /* El dibujo puede llegar después que este archivo. */
  if (!marco.firstElementChild) {
    var mo = new MutationObserver(function () {
      if (marco.firstElementChild || !marco.isConnected) { mo.disconnect(); preparar(); entrar(); }
    });
    mo.observe(saludo, { childList: true, subtree: true });
  }
})();
