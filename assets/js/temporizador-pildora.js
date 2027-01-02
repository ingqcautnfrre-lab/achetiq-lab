/* ============================================================
   AChETIQ — Temporizador Pomodoro: píldora (temporizador-pildora.js)
   ------------------------------------------------------------
   Con un bloque en marcha, el reloj acompaña en el resto del sitio:
   una píldora al pie con el tiempo, pausa y enlace al temporizador.
   footer.js la pide solo si hay un bloque empezado; sin temporizador
   en uso, ninguna página descarga este archivo ni pomodoro.js.
   Estilos: assets/css/temporizador-pildora.css
   ============================================================ */

(function () {
  'use strict';

  var P = window.AChETIQPomodoro, BASE = window.AChETIQBase;
  if (!P || !BASE || document.querySelector('[data-temporizador], .tz-pildora')) return;

  function el(tag, cls, texto) { var n = document.createElement(tag); if (cls) n.className = cls; if (texto) n.textContent = texto; return n; }

  var caja = el('aside', 'tz-pildora'), enlace = el('a', 'tz-pildora__enlace'), hora = el('strong'), que = el('span');
  var botones = el('div', 'tz-pildora__botones'), linea = el('i', 'tz-pildora__avance'), voz = el('p', 'sr-only');
  caja.setAttribute('aria-label', 'Temporizador Pomodoro');
  voz.setAttribute('role', 'status');
  enlace.href = BASE.resolve('pages/recursos/temporizador');
  enlace.append(hora, que);
  caja.append(enlace, botones, linea, voz);

  function boton(texto, fn) { var b = el('button', null, texto); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function color(M) { var c = M.ajustes.color; return M.estado.fase === 'estudio' ? c : c === 'viridian' ? 'cobalto' : 'viridian'; }

  function pasar(M) {
    var e = M.estado, t = e.sube ? P.reloj(P.corrido(e, M.ahora()), true) : P.reloj(P.restante(e, M.ahora()), false);
    if (e.modo === 'aviso') t = 'Terminó';
    else if (M.ajustes.ocultar) t = e.modo === 'pausa' ? 'En pausa' : e.fase === 'estudio' ? 'Estudiando' : 'Descanso';
    if (hora.textContent !== t) hora.textContent = t;
    linea.style.transform = 'scaleX(' + (e.sube ? 1 : P.avance(e, M.ahora())).toFixed(4) + ')';
  }

  var firma = '';
  function cambiar(M) {
    var e = M.estado, estudio = e.fase === 'estudio';
    if (e.modo === 'listo') { caja.remove(); return; }
    if (!caja.isConnected) document.body.append(caja);
    caja.className = 'tz-pildora pigmento--' + color(M);
    caja.dataset.modo = e.modo;
    que.textContent = e.modo === 'aviso' ? (estudio ? 'el bloque de estudio' : 'el descanso') : e.modo === 'pausa' && !M.ajustes.ocultar ? 'en pausa' : estudio ? e.materia || 'de estudio' : M.ajustes.ocultar ? '' : 'de descanso';
    var l = e.modo === 'aviso' ? [[estudio ? 'Descansar' : 'Estudiar', function () { M.siguiente(true); }]] : [[e.modo === 'corre' ? 'Pausar' : 'Seguir', e.modo === 'corre' ? M.pausar : M.empezar]];
    if (e.modo === 'aviso' && (M.sonando() || e.tel)) l.push(['Silenciar', M.callar]);
    /* El cronómetro corrió con todo cerrado: eso se resuelve en la página. */
    if (M.pendiente) { l = []; que.textContent = 'sin confirmar: abrilo para revisarlo'; }
    var f = l.map(function (x) { return x[0]; }).join('|');
    if (f !== firma || !botones.firstChild) {
      var tenia = botones.contains(document.activeElement);
      firma = f;
      botones.replaceChildren.apply(botones, l.map(function (x) { return boton(x[0], function () { x[1](); }); }));
      if (tenia && botones.firstChild) botones.firstChild.focus();
    }
    pasar(M);
  }

  P.crearMotor({
    origen: 'sitio', telefono: false,
    latido: BASE.resolve('assets/js/pomodoro-latido.js'),
    icono: BASE.resolve('icon-192.png'),
    alCambiar: cambiar, alPasar: pasar,
    alAvisar: function (M, fase) { voz.textContent = fase === 'estudio' ? 'Terminó el bloque de estudio.' : 'Terminó el descanso.'; }
  }).iniciar();
})();
