/* ============================================================
   AChETIQ — Cinta de fotografías de «Congresos y Actividades»
   ------------------------------------------------------------
   Reemplaza al desplazamiento automático infinito. El scroller es
   nativo (rueda, arrastre táctil, flechas del teclado): este script
   sólo agrega los botones, el contador y el estado de los extremos.
   Sin JavaScript la cinta sigue siendo recorrible.
   Los botones usan aria-disabled (no disabled) para no perder el
   foco del teclado al llegar a un extremo.
   ============================================================ */
(function () {
  'use strict';

  var cinta = document.querySelector('[data-cinta]');
  if (!cinta) return;

  var pista = cinta.querySelector('[data-cinta-pista]');
  var ant = cinta.querySelector('[data-cinta-anterior]');
  var sig = cinta.querySelector('[data-cinta-siguiente]');
  var actual = cinta.querySelector('[data-cinta-actual]');
  var items = Array.prototype.slice.call(pista.children);
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)');
  var pendiente = false;

  /* Posición de reposo de cada fotografía dentro del scroller. */
  function origen(i) { return items[i].offsetLeft - items[0].offsetLeft; }

  function indice() {
    var x = pista.scrollLeft, mejor = 0, dist = Infinity;
    items.forEach(function (_, i) {
      var d = Math.abs(origen(i) - x);
      if (d < dist) { dist = d; mejor = i; }
    });
    return mejor;
  }

  function alFinal() {
    return pista.scrollLeft + pista.clientWidth >= pista.scrollWidth - 4;
  }

  function actualizar() {
    pendiente = false;
    var i = indice();
    actual.textContent = String(alFinal() ? items.length : i + 1);
    ant.setAttribute('aria-disabled', String(pista.scrollLeft <= 4));
    sig.setAttribute('aria-disabled', String(alFinal()));
  }

  function mover(paso) {
    var destino = Math.max(0, Math.min(items.length - 1, indice() + paso));
    pista.scrollTo({ left: origen(destino), behavior: calmo.matches ? 'auto' : 'smooth' });
  }

  /* En pantallas anchas se avanza de a dos fotografías. */
  function salto() { return pista.clientWidth > 1100 ? 2 : 1; }

  ant.addEventListener('click', function () {
    if (ant.getAttribute('aria-disabled') !== 'true') mover(-salto());
  });
  sig.addEventListener('click', function () {
    if (sig.getAttribute('aria-disabled') !== 'true') mover(salto());
  });
  pista.addEventListener('scroll', function () {
    if (!pendiente) { pendiente = true; window.requestAnimationFrame(actualizar); }
  }, { passive: true });
  window.addEventListener('resize', actualizar, { passive: true });

  actualizar();
})();
