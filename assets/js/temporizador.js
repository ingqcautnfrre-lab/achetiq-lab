/* ============================================================
   AChETIQ — Temporizador Pomodoro: página (temporizador.js)
   ------------------------------------------------------------
   Interfaz de pages/recursos/temporizador.html. El tiempo, el
   registro y los sonidos están en pomodoro.js; aquí solo se
   muestra y se pulsa. Documentación: docs/TEMPORIZADOR.md

     1. Utilidades            5. Estadísticas
     2. Reloj                 6. Ajustes
     3. Pestañas y manual     7. Pantalla completa y flotante
     4. Registro              8. Atajos y arranque
   ============================================================ */

(function () {
  'use strict';

  var P = window.AChETIQPomodoro, BASE = window.AChETIQBase;
  var pagina = document.querySelector('[data-temporizador]');
  if (!P || !pagina) return;


  /* ─── 1. UTILIDADES ──────────────────────────────────────── */

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, hijos, attrs) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    (Array.isArray(hijos) ? hijos : hijos == null ? [] : [hijos]).forEach(function (h) { if (h != null) n.append(h); });
    Object.keys(attrs || {}).forEach(function (k) { if (attrs[k] != null && attrs[k] !== false) n.setAttribute(k, attrs[k] === true ? '' : attrs[k]); });
    return n;
  }
  var NS = 'http://www.w3.org/2000/svg';
  function svg(tag, attrs, hijos) {
    var n = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    (hijos || []).forEach(function (h) { n.append(h); });
    return n;
  }
  /* Íconos de trazo, 24 × 24, como los del resto del sitio. */
  var TRAZOS = {
    ojo: ['M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
    ojoNo: ['M4 4l16 16', 'M9.9 5.7A10 10 0 0 1 12 5.500c6.400 0 10 6.500 10 6.500a17 17 0 0 1-3.100 3.800', 'M6.300 7.400A16.500 16.500 0 0 0 2 12s3.600 6.500 10 6.500a10 10 0 0 0 4.200-.9', 'M10 10a3 3 0 0 0 4 4'],
    pleno: ['M4 9V4h5', 'M20 9V4h-5', 'M4 15v5h5', 'M20 15v5h-5'],
    plenoNo: ['M9 4v5H4', 'M15 4v5h5', 'M9 20v-5H4', 'M15 20v-5h5'],
    flotar: ['M3 5h18v14H3z', 'M12 12h7v5h-7z'],
    antes: ['m14 6-6 6 6 6'], despues: ['m10 6 6 6-6 6'],
    cerrar: ['M6 6l12 12', 'M18 6 6 18'], lapiz: ['M4 20h4L19 9l-4-4L4 16z', 'M13 7l4 4'], sonido: ['M5 9.500v5h3.500L13 18V6L8.500 9.500z', 'M17 9l4 6', 'M21 9l-4 6']
  };
  function icono(nombre) {
    return svg('svg', { viewBox: '0 0 24 24', width: 22, height: 22, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.75, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', focusable: 'false' },
      TRAZOS[nombre].map(function (d) { return svg('path', { d: d }); }));
  }
  function boton(texto, cls, alPulsar, attrs) {
    var b = el('button', cls, texto, Object.assign({ type: 'button' }, attrs || {}));
    b.addEventListener('click', alPulsar);
    return b;
  }
  function descargar(blob, nombre) {
    var u = URL.createObjectURL(blob), a = el('a', null, null, { href: u, download: nombre });
    document.body.append(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
  }
  function anunciar(t) { var n = $('tz-anuncio'); n.textContent = ''; setTimeout(function () { n.textContent = t; }, 60); }
  function plural(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }
  function horas(ms) { return (ms / 3600000).toFixed(1).replace('.', ','); }
  function fecha(iso, op) { return P.aFecha(iso).toLocaleDateString('es-AR', op); }
  function nombreDia(iso) {
    var hoy = P.dia(Date.now());
    if (iso === hoy) return 'Hoy';
    if (iso === P.sumarDias(hoy, -1)) return 'Ayer';
    var t = fecha(iso, { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  /* Diálogo único: título, contenido y botones [texto, clase, valor]. */
  var dialogo = $('tz-dialogo');
  function preguntar(titulo, cuerpo, botones) {
    return new Promise(function (ok) {
      var valor = null, antes = document.activeElement;
      var form = el('form', 'tz-dialogo__caja', [
        el('h2', 'tz-dialogo__titulo', titulo, { id: 'tz-dialogo-titulo' }),
        el('div', 'tz-dialogo__cuerpo', cuerpo),
        el('div', 'tz-dialogo__botones', botones.map(function (b) {
          return el('button', 'btn ' + b[1], b[0], { type: b[3] ? 'submit' : 'button', value: b[2] });
        }))
      ]);
      form.addEventListener('submit', function (ev) { ev.preventDefault(); valor = ev.submitter ? ev.submitter.value : botones.filter(function (b) { return b[3]; })[0][2]; dialogo.close(); });
      form.addEventListener('click', function (ev) { var b = ev.target.closest('button[type="button"][value]'); if (b) { valor = b.value; dialogo.close(); } });
      dialogo.replaceChildren(form);
      dialogo.onclose = function () { dialogo.onclose = null; ok(valor); if (antes && antes.isConnected) antes.focus(); };
      dialogo.onclick = function (ev) { if (ev.target === dialogo) dialogo.close(); };
      dialogo.showModal();
    });
  }
  function avisoSimple(titulo, texto) { return preguntar(titulo, el('p', null, texto), [['Entendido', 'btn-primary', 'ok', true]]); }


  /* ─── 2. RELOJ ───────────────────────────────────────────── */

  var banda = $('tz-banda'), digitos = $('tz-digitos'), cifras = digitos.firstElementChild, estadoTxt = $('tz-estado'), acciones = $('tz-acciones');
  var selMateria = $('tz-materia'), inTema = $('tz-tema');
  var NOMBRE = { estudio: 'Estudio', corto: 'Descanso', largo: 'Descanso largo' };
  var tituloBase = document.title, firmaAcciones = '', ultimoMinuto = '', materiasPlan = [], flotante = null;

  /* Molécula: el mismo dibujo dos veces; el de arriba se recorta al avance. */
  function molecula(id) {
    var L = P.licopeno(40), recorte = svg('rect', { x: 0, y: 0, width: 0, height: L.alto });
    var nodo = svg('svg', { viewBox: '0 0 ' + L.ancho + ' ' + L.alto, 'aria-hidden': 'true', focusable: 'false' }, [
      svg('clipPath', { id: id }, [recorte]),
      svg('path', { d: L.d, class: 'tz-molecula__base' }),
      svg('path', { d: L.d, class: 'tz-molecula__avance', 'clip-path': 'url(#' + id + ')' })
    ]);
    return { nodo: nodo, fijar: function (f) { recorte.setAttribute('width', (f <= 0 ? 0 : L.margen + f * (L.ancho - 2 * L.margen) + (f >= 1 ? L.margen : 0)).toFixed(2)); } };
  }
  var mol = molecula('tz-recorte');
  $('tz-molecula').append(mol.nodo);

  /* Cada cifra en su celda: el número no baila al cambiar. */
  function pintarCifras(donde, t) {
    if (donde.dataset.t === t) return;
    donde.dataset.t = t;
    while (donde.childNodes.length > t.length) donde.lastChild.remove();
    for (var i = 0; i < t.length; i++) {
      var c = donde.childNodes[i];
      if (!c || c.nodeType !== 1) { if (c) c.remove(); c = el('span'); donde.insertBefore(c, donde.childNodes[i] || null); }
      if (c.textContent !== t[i]) c.textContent = t[i];
      c.className = t[i] === ':' ? 'dos' : '';
    }
  }

  function textoReloj(M) {
    var e = M.estado, ahora = M.ahora();
    return e.modo === 'aviso' ? '00:00' : e.sube ? P.reloj(P.corrido(e, ahora), true) : P.reloj(P.restante(e, ahora), false);
  }

  function pasar(M) {
    var e = M.estado, t = textoReloj(M);
    document.title = e.modo === 'listo' ? tituloBase : (e.modo === 'aviso' ? 'Terminó · ' + NOMBRE[e.fase] : t + ' · ' + (e.modo === 'pausa' ? 'En pausa' : NOMBRE[e.fase]));
    if (flotante) flotante.pasar(t);
    if (document.hidden) return;
    var oculto = M.ajustes.ocultar && e.modo !== 'aviso';
    digitos.classList.toggle('tz-digitos--palabra', oculto);
    if (oculto) { var w = e.modo === 'pausa' ? 'En pausa' : e.modo === 'corre' && e.fase === 'estudio' ? 'Estudiando' : NOMBRE[e.fase]; if (cifras.dataset.t !== w) { cifras.dataset.t = w; cifras.textContent = w; } }
    else pintarCifras(cifras, t);
    /* Cronómetro: la molécula completa una vuelta por bloque de estudio. */
    var f = e.sube ? (P.corrido(e, M.ahora()) % (M.ajustes.estudio * P.MIN)) / (M.ajustes.estudio * P.MIN) : P.avance(e, M.ahora());
    mol.fijar(f);
    var min = Math.ceil((e.sube ? P.corrido(e, M.ahora()) : P.restante(e, M.ahora())) / P.MIN);
    var rotulo = e.modo === 'aviso' ? 'Terminó' : e.sube ? P.tiempo(P.corrido(e, M.ahora())) + ' de estudio' : 'Quedan ' + plural(min, 'minuto', 'minutos');
    if (rotulo !== ultimoMinuto) { ultimoMinuto = rotulo; digitos.setAttribute('aria-label', rotulo); $('tz-molecula').setAttribute('aria-label', 'Avance del bloque: ' + Math.round(f * 100) + ' por ciento, dibujado sobre la molécula de licopeno'); }
    if (e.modo === 'corre' && e.fase === 'estudio') pintarResumen(M);
  }

  function pintarEstado(M) {
    var e = M.estado, a = M.ajustes, t = '', n = Math.min(e.ciclo + 1, a.cada);
    if (M.pendiente) t = 'El cronómetro siguió mientras no estabas: de ' + P.horaDe(M.pendiente.desde) + ' a ' + P.horaDe(M.pendiente.hasta) + '. ¿Ese tiempo fue de estudio?';
    else if (e.modo === 'aviso') t = (e.fase === 'estudio' ? 'Bloque terminado' : 'Descanso terminado') + ' a las ' + P.horaDe(e.vence) + '. ' + (e.fase === 'estudio' ? 'Llevás ' + P.tiempo(P.estudiado(e, M.ahora())) + '.' : 'Empezá cuando quieras.');
    else if (e.fase === 'estudio') {
      if (e.sube && e.hecho) t = (e.modo === 'pausa' ? 'En pausa' : 'Seguís de largo') + ', llevás ' + P.tiempo(P.estudiado(e, M.ahora())) + ' en este bloque';
      else t = e.sube ? 'Cronómetro' : 'Bloque ' + n + ' de ' + a.cada;
      if (e.sube && e.hecho) { /* ya está dicho */ }
      else if (e.modo === 'corre') t += e.sube ? ' en marcha desde las ' + P.horaDe(e.tramos.length ? e.tramos[0][0] : e.desde) : a.ocultar ? '' : ' · termina a las ' + P.horaDe(P.terminaEn(e));
      else if (e.modo === 'pausa') t += ' · en pausa, llevás ' + P.tiempo(P.estudiado(e, M.ahora()));
    } else {
      t = e.modo === 'corre' ? 'Volvés a las ' + P.horaDe(P.terminaEn(e)) : e.modo === 'pausa' ? 'Descanso en pausa' : 'Descanso de ' + P.tiempo(e.dur);
    }
    if (M.sinSonido && e.modo === 'aviso') t += ' El navegador no dejó sonar el aviso.';
    if (estadoTxt.textContent !== t) estadoTxt.textContent = t;
  }

  /* [texto, principal, acción] según lo que se pueda hacer ahora. */
  function accionesDe(M) {
    var e = M.estado, a = M.ajustes, estudio = e.fase === 'estudio', r = [];
    var prox = estudio && (e.ciclo + 1) >= a.cada ? a.largo : a.corto;
    if (M.pendiente) return [['Sí, contarlo', true, function () { M.resolverHueco(true); }], ['No, descartarlo', false, function () { M.resolverHueco(false); }]];
    if (e.modo === 'listo') {
      r.push([estudio ? 'Empezar' : 'Empezar descanso', true, M.empezar]);
      if (!estudio) r.push(['Saltar descanso', false, function () { M.siguiente(false); }]);
      if (M.puedeDeshacer()) r.push(['Recuperar lo descartado', false, M.deshacer]);
    } else if (e.modo === 'aviso') {
      if (estudio) r.push(['Descansar ' + prox + ' min', true, function () { M.siguiente(true); }], ['+5 min', false, function () { M.sumar(5); }], ['Seguir de largo', false, M.seguirDeLargo]);
      else r.push(['Empezar a estudiar', true, function () { M.siguiente(true); }], ['+5 min', false, function () { M.sumar(5); }]);
      if (M.sonando() || e.tel) r.push(['Silenciar', false, M.callar]);
    } else {
      r.push([e.modo === 'corre' ? 'Pausar' : 'Seguir', true, e.modo === 'corre' ? M.pausar : M.empezar]);
      if (estudio) r.push(['Terminar', false, function () { M.siguiente(false); }], ['Descartar', false, M.descartar]);
      else r.push(['Saltar descanso', false, function () { M.siguiente(false); }]);
    }
    return r;
  }

  function pintarAcciones(M) {
    var lista = accionesDe(M), firma = lista.map(function (x) { return x[0]; }).join('|');
    if (firma === firmaAcciones) return;
    firmaAcciones = firma;
    var tenia = acciones.contains(document.activeElement);
    acciones.replaceChildren.apply(acciones, lista.map(function (x) { return boton(x[0], 'btn tz-btn' + (x[1] ? ' tz-btn--pleno' : ''), function () { x[2](); }); }));
    if (tenia) acciones.firstElementChild.focus();
    if (flotante) flotante.acciones(lista);
  }

  function pigmentoDe(M) {
    var c = M.ajustes.color;
    if (M.estado.fase === 'estudio') return c;
    return c === 'viridian' ? 'cobalto' : 'viridian';
  }
  function pintarColor(M) {
    var c = 'pigmento--' + pigmentoDe(M);
    [banda].concat(flotante ? [flotante.caja] : []).forEach(function (n) {
      if (n.classList.contains(c)) return;
      P.COLORES.forEach(function (x) { n.classList.remove('pigmento--' + x); });
      n.classList.add(c);
    });
  }

  function pintarResumen(M) {
    var ahora = M.ahora(), vivo = P.sesionDe(M.estado, ahora), l = sesiones.slice();
    if (vivo) l.push(vivo);
    var r = P.resumen(l, ahora), meta = M.ajustes.meta * P.MIN;
    poner($('tz-hoy'), P.tiempo(r.hoy) + (meta ? ' de ' + P.tiempo(meta) : ''));
    $('tz-hoy').parentNode.classList.toggle('cumplida', meta > 0 && r.hoy >= meta);
    poner($('tz-semana'), P.tiempo(r.semana));
    poner($('tz-racha'), plural(r.racha, 'día', 'días'));
  }
  function poner(n, t) { if (n.textContent !== t) n.textContent = t; }

  var sesiones = [], firmaSesiones = '';
  function cambiar(M) {
    banda.dataset.modo = M.estado.modo;
    document.querySelectorAll('.tz-fase').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.fase === M.estado.fase)); });
    pintarColor(M); pintarEstado(M); pintarAcciones(M); pintarOcultar(M);
    if (document.activeElement !== selMateria) elegirMateria(M.estado.materia);
    if (document.activeElement !== inTema && inTema.value !== M.estado.tema) inTema.value = M.estado.tema;
    sesiones = P.leerSesiones();
    var firma = JSON.stringify(sesiones);
    if (firma !== firmaSesiones) { firmaSesiones = firma; pintarRegistro(); if (!$('estadisticas').hidden) pintarEstadisticas(); }
    pintarResumen(M);
    pasar(M);
  }

  var motor = P.crearMotor({
    origen: 'sitio',
    latido: BASE.resolve('assets/js/pomodoro-latido.js'),
    icono: BASE.resolve('icon-192.png'),
    alCambiar: cambiar, alPasar: pasar,
    alAvisar: function (M, fase) { anunciar(fase === 'estudio' ? 'Terminó el bloque de estudio.' : 'Terminó el descanso.'); }
  });

  document.querySelectorAll('.tz-fase').forEach(function (b) {
    b.addEventListener('click', function () {
      var e = motor.estado;
      if (e.fase === b.dataset.fase && e.modo !== 'aviso') return;
      var guarda = P.sesionDe(e, motor.ahora());
      motor.cambiarFase(b.dataset.fase);
      if (guarda) anunciar('Se registraron ' + P.tiempo(P.segundos(guarda) * 1000) + ' de estudio.');
    });
  });

  /* Materias: las del Plan 2023 y las que se agreguen a mano. */
  function propias() { var l = P.leer('materias', []); return Array.isArray(l) ? l.filter(function (x) { return typeof x === 'string' && x; }) : []; }
  function opciones(sel, valor, conOtra) {
    var usadas = {}, grupos = [], rec = [];
    sesiones.slice().reverse().forEach(function (s) { if (s.m && !usadas[s.m] && rec.length < 5) { usadas[s.m] = 1; rec.push(s.m); } });
    var nodo = function (m) { return el('option', null, m, { value: m }); };
    grupos.push(el('option', null, 'Sin materia', { value: '' }));
    if (rec.length) grupos.push(el('optgroup', null, rec.map(nodo), { label: 'Recientes' }));
    var todas = materiasPlan.reduce(function (l, g) { return l.concat(g[1]); }, []), mias = propias();
    if (valor && todas.indexOf(valor) === -1 && mias.indexOf(valor) === -1) mias = mias.concat(valor);
    if (mias.length) grupos.push(el('optgroup', null, mias.map(nodo), { label: 'Agregadas por vos' }));
    materiasPlan.forEach(function (g) { grupos.push(el('optgroup', null, g[1].map(nodo), { label: g[0] })); });
    if (conOtra) grupos.push(el('option', null, 'Agregar otra…', { value: '\u0000otra' }));
    sel.replaceChildren.apply(sel, grupos);
    sel.value = valor || '';
  }
  function elegirMateria(m) { if (!selMateria.options.length || selMateria.value !== m || selMateria.dataset.n !== String(sesiones.length)) { opciones(selMateria, m, true); selMateria.dataset.n = sesiones.length; } }
  function pedirMateria() {
    var i = el('input', 'form__input', null, { type: 'text', maxlength: 80, required: true, autocomplete: 'off', 'aria-label': 'Nombre de la materia', placeholder: 'Ej.: Inglés técnico' });
    return preguntar('Agregar materia', i, [['Agregar', 'btn-primary', 'ok', true], ['Cancelar', 'seg-btn-ghost', 'no']]).then(function (v) {
      var n = i.value.trim().replace(/\s+/g, ' ');
      if (v !== 'ok' || !n) return null;
      var hay = propias().concat(materiasPlan.reduce(function (l, g) { return l.concat(g[1]); }, [])).filter(function (x) { return x.toLowerCase() === n.toLowerCase(); })[0];
      if (!hay) P.guardar('materias', propias().concat(n));
      return hay || n;
    });
  }
  selMateria.addEventListener('change', function () {
    if (selMateria.value !== '\u0000otra') { motor.etiquetar(selMateria.value, null); return; }
    selMateria.value = motor.estado.materia;
    pedirMateria().then(function (n) { if (n) { motor.etiquetar(n, null); selMateria.blur(); opciones(selMateria, n, true); } });
  });
  inTema.addEventListener('change', function () { motor.etiquetar(null, inTema.value.trim()); });
  inTema.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') inTema.blur(); });

  fetch(BASE.resolve('data/plan_academico.json'), { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (d) {
    var N = { I: 'Primer año', II: 'Segundo año', III: 'Tercer año', IV: 'Cuarto año', V: 'Quinto año', X: 'Electivas' };
    materiasPlan = Object.keys(N).map(function (k) { return [N[k], d.materias.filter(function (m) { return m.nivel === k && m.tipo !== 'acreditacion'; }).map(function (m) { return m.nombre; })]; }).filter(function (g) { return g[1].length; });
    opciones(selMateria, motor.estado.materia, true);
  }).catch(function () { /* quedan las agregadas a mano */ });


  /* ─── 3. PESTAÑAS Y MANUAL ───────────────────────────────── */

  var pestanas = Array.prototype.slice.call(document.querySelectorAll('.tz-pestanas [role="tab"]'));
  function abrir(nombre, foco) {
    pestanas.forEach(function (t) {
      var si = t.dataset.panel === nombre;
      t.setAttribute('aria-selected', String(si));
      t.tabIndex = si ? 0 : -1;
      $(t.dataset.panel).hidden = !si;
      if (si && foco) t.focus();
    });
    if (nombre === 'estadisticas') pintarEstadisticas();
  }
  pestanas.forEach(function (t, i) {
    t.addEventListener('click', function () { abrir(t.dataset.panel); history.replaceState(null, '', '#' + t.dataset.panel); });
    t.addEventListener('keydown', function (ev) {
      var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: pestanas.length - 1 }[ev.key];
      if (n == null) return;
      ev.preventDefault();
      abrir(pestanas[(n + pestanas.length) % pestanas.length].dataset.panel, true);
    });
  });
  /* #manual, #ajustes o un apartado del manual (#manual-teclado). */
  function porAncla(ev) {
    var id = decodeURIComponent(location.hash.slice(1)), destino = id && $(id), panel = destino && destino.closest('.tz-panel');
    if (!panel) return;
    abrir(panel.id);
    requestAnimationFrame(function () { (destino === panel ? document.querySelector('.tz-pestanas') : destino).scrollIntoView({ block: 'start' }); });
  }
  window.addEventListener('hashchange', porAncla);
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[href^="#"]');
    if (a && a.getAttribute('href') === location.hash) porAncla();
  });


  /* ─── 4. REGISTRO ────────────────────────────────────────── */

  var diaVisto = P.dia(Date.now()), ORIGEN = { guia: 'desde una guía', manual: 'anotada a mano', importada: 'importada' };

  function pintarRegistro() {
    var caja = $('tz-sesiones'), hoy = P.dia(Date.now()), total = 0;
    if (diaVisto > hoy) diaVisto = hoy;
    $('tz-dia-titulo').textContent = nombreDia(diaVisto);
    $('tz-dia-despues').disabled = diaVisto === hoy;
    P.repartir(sesiones, function (iso, h, ms) { if (iso === diaVisto) total += ms; });
    var lista = sesiones.filter(function (s) { return s.t.some(function (x) { return P.dia(x[0]) === diaVisto || P.dia(x[1] - 1) === diaVisto; }); });
    if (!lista.length) {
      caja.replaceChildren(el('p', 'tz-vacio', diaVisto === hoy ? 'Todavía no hay estudio registrado hoy. Empezá un bloque, o anotá el que hayas hecho sin el temporizador.' : 'Sin estudio registrado este día.'));
      return;
    }
    caja.replaceChildren(
      el('p', 'tz-total', [el('strong', null, P.tiempo(total)), ' en ' + plural(lista.length, 'sesión', 'sesiones')]),
      el('ul', 'tz-lista', lista.map(function (s) {
        var extra = [s.x, ORIGEN[s.o]].filter(Boolean).join(' · ');
        var b = boton(icono('lapiz'), 'tz-editar', function () { editar(s); }, { 'aria-label': 'Corregir la sesión de las ' + P.horaDe(P.inicio(s)), title: 'Corregir' });
        return el('li', null, [
          el('span', 'tz-lista__hora', P.horaDe(P.inicio(s)) + ' a ' + P.horaDe(P.fin(s))),
          el('span', 'tz-lista__que', [el('strong', null, s.m || 'Sin materia'), extra ? el('span', null, extra) : null]),
          el('span', 'tz-lista__cuanto', P.tiempo(P.segundos(s) * 1000)), b
        ]);
      }), { role: 'list' }));
  }
  $('tz-dia-antes').append(icono('antes'));
  $('tz-dia-despues').append(icono('despues'));
  $('tz-dia-antes').addEventListener('click', function () { diaVisto = P.sumarDias(diaVisto, -1); pintarRegistro(); });
  $('tz-dia-despues').addEventListener('click', function () { diaVisto = P.sumarDias(diaVisto, 1); pintarRegistro(); });

  function campo(rotulo, control) { return el('label', 'form__field', [el('span', 'form__label', rotulo), control]); }

  function editar(s) {
    var sel = el('select', 'form__input'), tema = el('input', 'form__input', null, { type: 'text', maxlength: 120, autocomplete: 'off' });
    opciones(sel, s.m, false); tema.value = s.x || '';
    preguntar('Corregir sesión', [el('p', 'tz-nota', nombreDia(P.dia(P.inicio(s))) + ', ' + P.horaDe(P.inicio(s)) + ' a ' + P.horaDe(P.fin(s)) + ' · ' + P.tiempo(P.segundos(s) * 1000)), campo('Materia', sel), campo('Tema', tema)],
      [['Guardar', 'btn-primary', 'ok', true], ['Cancelar', 'seg-btn-ghost', 'no'], ['Eliminar', 'tz-btn-peligro', 'borrar']]).then(function (v) {
      if (v === 'ok') P.cambiarSesion(s.id, { m: sel.value, x: tema.value.trim() || undefined });
      if (v === 'borrar') P.quitarSesion(s.id);
      if (v === 'ok' || v === 'borrar') { cambiar(motor); anunciar(v === 'ok' ? 'Sesión corregida.' : 'Sesión eliminada.'); }
    });
  }

  $('tz-anotar').addEventListener('click', function () {
    var hoy = P.dia(Date.now()), sel = el('select', 'form__input');
    opciones(sel, motor.estado.materia, false);
    var d = el('input', 'form__input', null, { type: 'date', required: true, max: hoy, value: diaVisto });
    var h = el('input', 'form__input', null, { type: 'time', required: true });
    var m = el('input', 'form__input', null, { type: 'number', required: true, min: 1, max: 720, step: 1, inputmode: 'numeric', placeholder: 'Ej.: 45' });
    var tema = el('input', 'form__input', null, { type: 'text', maxlength: 120, autocomplete: 'off' });
    preguntar('Anotar estudio hecho sin el temporizador', [el('div', 'tz-tres', [campo('Día', d), campo('Desde las', h), campo('Minutos', m)]), campo('Materia', sel), campo('Tema (opcional)', tema)],
      [['Anotar', 'btn-primary', 'ok', true], ['Cancelar', 'seg-btn-ghost', 'no']]).then(function (v) {
      if (v !== 'ok') return;
      var p = h.value.split(':'), ini = P.aFecha(d.value); ini.setHours(+p[0], +p[1], 0, 0);
      var a = ini.getTime(), b = a + Math.round(+m.value) * P.MIN;
      if (b > Date.now() + P.MIN) { avisoSimple('Revisá el horario', 'Esa sesión terminaría en el futuro: ' + P.horaDe(b) + ' del ' + fecha(P.dia(b), { day: 'numeric', month: 'long' }) + '.'); return; }
      var s = { id: P.identificador(a), t: [[a, b]], m: sel.value, o: 'manual' };
      if (tema.value.trim()) s.x = tema.value.trim();
      if (!P.agregarSesiones([s])) { avisoSimple('Ya estaba', 'Hay una sesión igual en el registro.'); return; }
      diaVisto = d.value; cambiar(motor); anunciar('Sesión anotada.');
    });
  });


  /* ─── 5. ESTADÍSTICAS ────────────────────────────────────────
     Un solo período gobierna todos los gráficos. Un solo tono por
     gráfico (magnitud), valores en tinta y una tabla equivalente. */

  var rango = 30;
  document.querySelectorAll('#tz-rango button').forEach(function (b) {
    b.addEventListener('click', function () {
      rango = +b.dataset.dias;
      document.querySelectorAll('#tz-rango button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      pintarEstadisticas();
    });
  });

  function redondo(max) {                 /* tope del eje, en horas */
    var p = [0.5, 1, 2, 3, 4, 6, 8, 10, 12, 16, 20, 24, 30, 40, 50, 60, 80, 100, 150, 200, 300, 400, 600, 800, 1000, 2000];
    for (var i = 0; i < p.length; i++) if (max <= p[i]) return p[i];
    return Math.ceil(max / 1000) * 1000;
  }
  function tabla(cab, filas) {
    return el('details', 'tz-tabla', [el('summary', null, 'Ver los datos'),
      el('div', 'tz-tabla__marco', el('table', null, [
        el('thead', null, el('tr', null, cab.map(function (c) { return el('th', null, c, { scope: 'col' }); }))),
        el('tbody', null, filas.map(function (f) { return el('tr', null, f.map(function (c, i) { return i ? el('td', null, c) : el('th', null, c, { scope: 'row' }); })); }))
      ]))]);
  }
  /* Columnas: datos [{r: rótulo, n: nombre completo, v: ms, d: destacar}] */
  function columnas(datos, op) {
    op = op || {};
    var max = datos.reduce(function (m, d) { return Math.max(m, d.v); }, 0), tope = redondo(Math.max(max, op.meta || 0) / 3600000 || 0.5);
    var lect = el('p', 'tz-lectura', op.ayuda || 'Señalá una columna para ver su valor.');
    var area = el('div', 'tz-columnas' + (datos.length > 14 ? ' tz-columnas--finas' : ''), [
      el('span', 'tz-eje tz-eje--alto', String(tope).replace('.', ',') + ' h'), el('span', 'tz-eje tz-eje--medio', String(tope / 2).replace('.', ',') + ' h')]);
    datos.forEach(function (d) {
      var barra = el('span', 'tz-columna__barra' + (d.d ? ' destacada' : '')), c = el('span', 'tz-columna', [el('span', 'tz-columna__hueco', barra), el('span', 'tz-columna__r', d.r)]);
      barra.style.height = (d.v / 3600000 / tope * 100).toFixed(2) + '%';
      var ver = function () { lect.textContent = d.n + ': ' + (d.v ? P.tiempo(d.v) : 'sin estudio') + '.'; };
      c.addEventListener('pointerenter', ver); c.addEventListener('pointerdown', ver);
      area.append(c);
    });
    area.addEventListener('pointerleave', function () { lect.textContent = op.ayuda || 'Señalá una columna para ver su valor.'; });
    if (op.meta) { var l = el('span', 'tz-columnas__meta', el('span', null, op.metaRotulo)); l.style.setProperty('--y', (op.meta / 3600000 / tope * 100).toFixed(2)); area.append(l); }
    area.setAttribute('aria-hidden', 'true');
    return [area, lect];
  }
  function bloque(titulo, cls, hijos) { return el('section', 'tz-bloque ' + (cls || ''), [el('h3', 'tz-bloque__titulo', titulo)].concat(hijos)); }

  function pintarEstadisticas() {
    var caja = $('tz-graficos'), ahora = Date.now(), hoy = P.dia(ahora);
    if (!sesiones.length) { caja.replaceChildren(el('p', 'tz-vacio', 'Cuando termines tu primer bloque, acá vas a ver cuánto estudiás, qué materias y en qué horarios. También podés importar un registro desde Ajustes.')); return; }
    var R = P.resumen(sesiones, ahora), primero = P.dia(P.inicio(sesiones[0]));
    var desde = rango ? P.sumarDias(hoy, 1 - rango) : primero;
    if (primero > desde) { var corto = primero; } else corto = desde;
    var nDias = Math.max(1, P.diasEntre(corto, hoy) + 1);
    var dias = {}, materias = {}, horasDia = Array(24).fill(0), semana = Array(7).fill(0), total = 0;
    P.repartir(sesiones, function (iso, h, ms, s) {
      if (iso < desde || iso > hoy) return;
      dias[iso] = (dias[iso] || 0) + ms; total += ms;
      var m = s.m || 'Sin materia'; materias[m] = (materias[m] || 0) + ms;
      horasDia[h] += ms; semana[(P.aFecha(iso).getDay() + 6) % 7] += ms;
    });
    var conEstudio = Object.keys(dias).filter(function (d) { return dias[d] >= P.MIN; }).length, meta = motor.ajustes.meta * P.MIN;

    /* Cifras */
    var dif = R.semana - R.semanaAnterior;
    var cifras = el('dl', 'tz-cifras', [
      ['En el período', P.tiempo(total), plural(conEstudio, 'día', 'días') + ' con estudio'],
      ['Promedio por día', P.tiempo(total / nDias), 'contando los días sin estudio'],
      ['Esta semana', P.tiempo(R.semana), R.semanaAnterior ? (dif >= 0 ? '+' : '−') + P.tiempo(Math.abs(dif)) + ' que la anterior' : 'desde el lunes'],
      ['Racha', plural(R.racha, 'día', 'días'), 'la mejor, ' + plural(R.mejorRacha, 'día', 'días')],
      ['Mejor día', P.tiempo(R.dias[R.mejorDia] || 0), R.mejorDia ? fecha(R.mejorDia, { day: 'numeric', month: 'long', year: 'numeric' }) : ''],
      ['Sesión más larga', P.tiempo(P.segundos(R.larga) * 1000), fecha(P.dia(P.inicio(R.larga)), { day: 'numeric', month: 'long', year: 'numeric' })]
    ].map(function (c) { return el('div', null, [el('dt', null, c[0]), el('dd', null, [el('strong', null, c[1]), el('span', null, c[2])])]); }));

    /* Evolución: por día hasta 30 días; por semana en períodos más largos */
    var serie = [], i, d, porSemana = nDias > 31;
    if (!porSemana) for (i = (rango || nDias) - 1; i >= 0; i--) { d = P.sumarDias(hoy, -i); serie.push({ iso: d, v: dias[d] || 0, r: (rango || nDias) <= 7 ? fecha(d, { weekday: 'short' }).replace('.', '') : (i % 5 === 0 ? String(+d.slice(8)) : ''), n: nombreDia(d) }); }
    else {
      var lunes = P.sumarDias(corto, -((P.aFecha(corto).getDay() + 6) % 7)), sumas = {};
      Object.keys(dias).forEach(function (x) { var k = Math.floor(P.diasEntre(lunes, x) / 7); sumas[k] = (sumas[k] || 0) + dias[x]; });
      var n = Math.floor(P.diasEntre(lunes, hoy) / 7) + 1, salto = Math.ceil(n / 9);
      for (i = Math.max(0, n - 60); i < n; i++) { d = P.sumarDias(lunes, i * 7); serie.push({ iso: d, v: sumas[i] || 0, r: (n - 1 - i) % salto === 0 ? fecha(d, { day: 'numeric', month: 'numeric' }) : '', n: 'Semana del ' + fecha(d, { day: 'numeric', month: 'long' }) }); }
    }
    if (meta && !porSemana) serie.forEach(function (x) { x.d = x.v >= meta; });
    var evol = bloque(porSemana ? 'Horas por semana' : 'Horas por día', 'tz-bloque--ancho', columnas(serie, { meta: porSemana ? 0 : meta, metaRotulo: 'Meta: ' + P.tiempo(meta) })
      .concat(tabla([porSemana ? 'Semana' : 'Día', 'Tiempo'], serie.filter(function (x) { return x.v; }).map(function (x) { return [x.n, P.tiempo(x.v)]; }))));

    /* Materias: barras horizontales rotuladas; desde la novena, juntas */
    var lista = Object.keys(materias).map(function (k) { return [k, materias[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
    var resto = lista.slice(8), visibles = lista.slice(0, 8);
    if (resto.length) visibles.push(['Otras ' + resto.length, resto.reduce(function (s, x) { return s + x[1]; }, 0)]);
    var mayor = Math.max.apply(null, visibles.map(function (x) { return x[1]; }).concat(1));
    var mat = bloque('Horas por materia', '', [el('ul', 'tz-barras', visibles.map(function (x) {
      var b = el('span', 'tz-barras__b'); b.style.width = (x[1] / mayor * 100).toFixed(2) + '%';
      return el('li', null, [el('span', 'tz-barras__n', x[0]), el('span', 'tz-barras__v', P.tiempo(x[1]) + ' · ' + Math.round(x[1] / total * 100) + ' %'), el('span', 'tz-barras__p', b)]);
    }), { role: 'list' })]);

    /* Día de la semana: promedio sobre todos esos días del período */
    var veces = Array(7).fill(0);
    for (i = 0; i < nDias; i++) veces[(P.aFecha(P.sumarDias(hoy, -i)).getDay() + 6) % 7]++;
    var DS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
    var sem = DS.map(function (x, k) { return { r: x.slice(0, 3), n: 'Promedio de los ' + x + (k > 4 ? 's' : ''), v: veces[k] ? semana[k] / veces[k] : 0 }; });
    var bsem = bloque('Promedio por día de la semana', '', columnas(sem).concat(tabla(['Día', 'Promedio'], sem.map(function (x, k) { return [DS[k], P.tiempo(x.v)]; }))));

    var hs = horasDia.map(function (v, h) { return { r: h % 6 === 0 ? String(h) : '', n: 'De ' + h + ' a ' + (h + 1) + ' h', v: v }; });
    var bhora = bloque('A qué hora estudiás', '', columnas(hs).concat(tabla(['Hora', 'Tiempo'], hs.filter(function (x) { return x.v; }).map(function (x) { return [x.n, P.tiempo(x.v)]; }))));

    caja.replaceChildren(cifras, evol, calendario(R, hoy), el('div', 'tz-trio', [mat, bsem, bhora]),
      el('div', 'tz-botonera', [boton('Guardar resumen como imagen', 'btn btn-secondary', guardarImagen)]));
  }

  /* Calendario: una columna por semana, el lunes arriba. */
  var NIVELES = [[0, 'sin estudio'], [1, 'hasta 1 h'], [2, 'hasta 2 h 30 min'], [3, 'hasta 4 h 30 min'], [4, 'más']];
  function nivel(ms) { var h = ms / 3600000; return ms < P.MIN ? 0 : h <= 1 ? 1 : h <= 2.5 ? 2 : h <= 4.5 ? 3 : 4; }
  function calendario(R, hoy) {
    var ancho = $('tz-graficos').clientWidth || 900, nSem = Math.max(14, Math.min(53, Math.floor((ancho - 48) / 21)));
    var lunes = P.sumarDias(hoy, -((P.aFecha(hoy).getDay() + 6) % 7) - 7 * (nSem - 1));
    var lect = el('p', 'tz-lectura', 'Señalá un día para ver cuánto estudiaste; pulsalo para abrir su registro.'), grilla = el('div', 'tz-calendario'), mes = '';
    grilla.append(el('span', 'tz-calendario__d', 'lun'), el('span', 'tz-calendario__d tz-calendario__d--3', 'mié'), el('span', 'tz-calendario__d tz-calendario__d--5', 'vie'));
    for (var s = 0; s < nSem; s++) {
      for (var k = 0; k < 7; k++) {
        var iso = P.sumarDias(lunes, s * 7 + k);
        if (k === 0) { var m = fecha(iso, { month: 'short' }).replace('.', ''); if (m !== mes && +iso.slice(8) <= 7) { var r = el('span', 'tz-calendario__m', m); r.style.gridColumn = String(s + 2); grilla.append(r); mes = m; } }
        if (iso > hoy) break;
        celdaDia(iso, s, k);
      }
    }
    function celdaDia(iso, s, k) {
      var v = R.dias[iso] || 0, n = nombreDia(iso) + ': ' + (v ? P.tiempo(v) : 'sin estudio');
      var b = el('button', 'tz-celda n' + nivel(v), null, { type: 'button', tabindex: -1, 'aria-label': n });
      b.style.gridColumn = String(s + 2); b.style.gridRow = String(k + 2);
      b.addEventListener('pointerenter', function () { lect.textContent = n + '.'; });
      b.addEventListener('focus', function () { lect.textContent = n + '.'; });
      b.addEventListener('click', function () { diaVisto = iso; pintarRegistro(); abrir('registro'); document.querySelector('.tz-pestanas').scrollIntoView({ block: 'start' }); });
      b.dataset.i = s * 7 + k;
      grilla.append(b);
    }
    /* Un solo alto con Tab; adentro, las flechas. */
    var celdas = grilla.querySelectorAll('.tz-celda');
    celdas[celdas.length - 1].tabIndex = 0;
    grilla.addEventListener('keydown', function (ev) {
      var paso = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[ev.key], i = +ev.target.dataset.i;
      if (!paso || isNaN(i)) return;
      ev.preventDefault();
      var otra = celdas[i + paso];
      if (otra) { ev.target.tabIndex = -1; otra.tabIndex = 0; otra.focus(); }
    });
    var ley = el('p', 'tz-leyenda', ['Por día:'].concat(NIVELES.map(function (n) { return el('span', null, [el('i', 'tz-celda n' + n[0]), n[1]]); })));
    return bloque('Calendario', 'tz-bloque--ancho', [el('div', 'tz-calendario__marco', grilla), el('div', 'tz-calendario__pie', [lect, ley])]);
  }

  /* Imagen del período, dibujada en un lienzo (1080 × 1350). */
  function guardarImagen() {
    var est = getComputedStyle(document.documentElement), col = function (v) { return est.getPropertyValue(v).trim(); };
    var W = 1080, H = 1350, c = el('canvas', null, null, { width: W, height: H }), x = c.getContext('2d'), ahora = Date.now(), hoy = P.dia(ahora);
    var R = P.resumen(sesiones, ahora), desde = rango ? P.sumarDias(hoy, 1 - rango) : P.dia(P.inicio(sesiones[0])), mats = {}, tot = 0;
    P.repartir(sesiones, function (iso, h, ms, s) { if (iso >= desde && iso <= hoy) { var m = s.m || 'Sin materia'; mats[m] = (mats[m] || 0) + ms; tot += ms; } });
    var F = function (peso, t, mono) { return peso + ' ' + t + 'px ' + (mono ? '"Hanken Grotesk"' : 'Archivo') + ', Arial, sans-serif'; };
    var pleno = col('--licopeno-700'), hondo = col('--licopeno-900'), claro = col('--licopeno-100');
    Promise.all([document.fonts.load(F(700, 40)), document.fonts.load(F(400, 30, 1)), document.fonts.load(F(600, 30, 1)), new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = BASE.resolve('assets/img/logo/achetiq-logo.svg'); })]).then(function (v) {
      var logo = v[3], y;
      x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, W, H);
      x.fillStyle = pleno; x.fillRect(0, 0, W, 590);
      x.fillStyle = claro; x.font = F(400, 32, 1); x.textBaseline = 'alphabetic';
      var largo = { day: 'numeric', month: 'long', year: 'numeric' };
      x.fillText('Del ' + fecha(desde, desde.slice(0, 4) === hoy.slice(0, 4) ? { day: 'numeric', month: 'long' } : largo) + ' al ' + fecha(hoy, largo), 72, 112);
      x.fillStyle = '#FFFFFF'; x.font = F(700, 62); x.fillText('Estudié', 72, 206);
      x.font = F(700, 148); var t = P.tiempo(tot); while (x.measureText(t).width > W - 144) { var z = parseInt(/(\d+)px/.exec(x.font)[1], 10) - 6; x.font = F(700, z); }
      x.fillText(t, 66, 360);
      var L = P.licopeno(30, 6), esc = (W - 144) / L.ancho;
      x.save(); x.translate(72, 430); x.scale(esc, esc); x.strokeStyle = '#FFFFFF'; x.lineWidth = 2.6; x.lineJoin = x.lineCap = 'round'; x.stroke(new Path2D(L.d)); x.restore();
      y = 680; x.fillStyle = '#131720'; x.font = F(700, 38); x.fillText('Por materia', 72, y); y += 30;
      var l = Object.keys(mats).map(function (k) { return [k, mats[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 5);
      l.forEach(function (m) {
        x.font = F(600, 29, 1); x.fillStyle = '#131720';
        var n = m[0]; while (x.measureText(n).width > 660) n = n.slice(0, -2).trim() + '…';
        x.fillText(n, 72, y + 36); x.textAlign = 'right'; x.font = F(400, 29, 1); x.fillText(P.tiempo(m[1]), W - 72, y + 36); x.textAlign = 'left';
        x.fillStyle = claro; x.fillRect(72, y + 50, W - 144, 12); x.fillStyle = pleno; x.fillRect(72, y + 50, (W - 144) * m[1] / l[0][1], 12); y += 88;
      });
      x.fillStyle = '#444953'; x.font = F(400, 29, 1); x.fillText('Racha de ' + plural(R.racha, 'día', 'días') + '. La mejor, ' + plural(R.mejorRacha, 'día', 'días') + '.', 72, 1206);
      if (logo) x.drawImage(logo, W - 72 - 92, H - 72 - 92, 92, 92);
      x.fillStyle = hondo; x.font = F(700, 30); x.fillText('Temporizador Pomodoro de AChETIQ', 72, H - 84);
      c.toBlob(function (b) { if (b) descargar(b, 'estudio_' + desde + '_a_' + hoy + '.png'); }, 'image/png');
    });
  }


  /* ─── 6. AJUSTES ─────────────────────────────────────────── */

  var form = $('tz-ajustes'), esCasilla = function (c) { return c.type === 'checkbox'; };
  [$('tz-sonido-estudio'), $('tz-sonido-descanso')].forEach(function (s) { Object.keys(P.SONIDOS).forEach(function (k) { s.append(el('option', null, P.SONIDOS[k], { value: k })); }); });

  function pintarAjustes() {
    var a = motor.ajustes;
    Array.prototype.forEach.call(form.elements, function (c) {
      if (!c.name || !(c.name in a) || c === document.activeElement && c.type !== 'checkbox') return;
      if (esCasilla(c)) c.checked = a[c.name]; else if (c.type === 'radio') c.checked = c.value === a[c.name]; else c.value = a[c.name];
    });
    $('tz-volumen-valor').textContent = a.volumen + ' %';
    if (document.activeElement !== $('tz-meta')) $('tz-meta').value = a.meta ? a.meta / 60 : '';
    document.querySelectorAll('#tz-ritmos button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.ritmo === [a.estudio, a.corto, a.largo].join(','))); });
  }
  form.addEventListener('submit', function (ev) { ev.preventDefault(); });
  form.addEventListener('input', function (ev) { if (ev.target.name === 'volumen') $('tz-volumen-valor').textContent = ev.target.value + ' %'; });
  form.addEventListener('change', function (ev) {
    var c = ev.target, n = c.name, v;
    if (c === $('tz-meta')) { v = parseFloat(String(c.value).replace(',', '.')); motor.ajustar({ meta: isFinite(v) ? v * 60 : 0 }); c.value = motor.ajustes.meta ? motor.ajustes.meta / 60 : ''; if (!$('estadisticas').hidden) pintarEstadisticas(); return; }
    if (!n || !(n in P.POR_DEFECTO)) return;
    v = esCasilla(c) ? c.checked : c.type === 'number' || c.type === 'range' ? (c.value === '' ? P.POR_DEFECTO[n] : +c.value) : c.value.trim();
    if (n === 'notificar' && v) { pedirPermiso(c); return; }
    if (n === 'telInicio' || n === 'telParar') {
      var mal = v !== '' && !P.RE_TELEFONO.test(v), err = $('tz-tel-error');
      err.hidden = !mal; c.setAttribute('aria-invalid', String(mal));
      err.textContent = mal ? 'Tiene que empezar con https://trigger.macrodroid.com/ y seguir con las dos partes que muestra MacroDroid.' : '';
      if (mal) return;
    }
    if ((n === 'telEstudio' || n === 'telDescanso') && v && !motor.ajustes.telInicio) { c.checked = false; $('tz-tel-error').hidden = false; $('tz-tel-error').textContent = 'Primero cargá la dirección para sonar.'; return; }
    if ((n === 'sonidoEstudio' || n === 'sonidoDescanso') && v === 'propio' && !hayAudio) { c.value = motor.ajustes[n]; $('tz-audio').click(); return; }
    var cambio = {}; cambio[n] = v; motor.ajustar(cambio);
    if (c.type === 'number') c.value = motor.ajustes[n];
    if (n === 'estudio' || n === 'corto' || n === 'largo' || n === 'cada' || n === 'cronometro') avisarTiempos();
    pintarAjustes();
  });
  /* Con un bloque en marcha, los tiempos nuevos rigen desde el próximo. */
  function avisarTiempos() { if (motor.estado.modo !== 'listo') anunciar('Se aplica desde el próximo bloque.'); }
  document.querySelectorAll('#tz-ritmos button').forEach(function (b) {
    b.addEventListener('click', function () { var r = b.dataset.ritmo.split(',').map(Number); motor.ajustar({ estudio: r[0], corto: r[1], largo: r[2] }); pintarAjustes(); avisarTiempos(); });
  });
  document.querySelectorAll('[data-probar]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (motor.sonando()) { motor.callar(); return; }
      motor.probarSonido(motor.ajustes[b.dataset.probar]);
    });
  });
  function pedirPermiso(c) {
    c.checked = false;
    if (!('Notification' in window)) { avisoSimple('Este navegador no las admite', 'Las notificaciones del sistema no están disponibles acá. El sonido y el título de la pestaña avisan igual.'); return; }
    Notification.requestPermission().then(function (p) {
      if (p === 'granted') { motor.ajustar({ notificar: true }); c.checked = true; return; }
      avisoSimple('El navegador no dio permiso', 'Para activarlas, entrá al candado que está junto a la dirección de la página, permití las notificaciones y volvé a marcar la casilla.');
    });
  }

  /* Audio y fondo propios */
  var hayAudio = false;
  function mostrarAudio(f) { hayAudio = !!f; $('tz-audio-nombre').textContent = 'Audio propio: ' + (f ? f.name || 'cargado' : 'ninguno') + '.'; $('tz-audio-quitar').hidden = !f; }
  P.archivo('audio').then(mostrarAudio).catch(function () { /* sin IndexedDB */ });
  $('tz-audio-elegir').addEventListener('click', function () { $('tz-audio').click(); });
  $('tz-audio').addEventListener('change', function () {
    var f = this.files[0]; this.value = '';
    if (!f) return;
    if (f.size > 8 * 1048576) { avisoSimple('El audio es muy pesado', 'Elegí uno de hasta 8 MB.'); return; }
    P.archivo('audio', f).then(function () { return motor.probarSonido('propio'); }).then(function (bien) {
      if (!bien) { return P.archivo('audio', null).then(function () { mostrarAudio(null); avisoSimple('No se pudo leer ese audio', 'Probá con un archivo MP3, M4A, OGG o WAV.'); }); }
      mostrarAudio(f); motor.ajustar({ sonidoEstudio: 'propio' }); pintarAjustes();
    }).catch(function () { avisoSimple('No se pudo guardar', 'El navegador no permite guardar archivos en este modo.'); });
  });
  $('tz-audio-quitar').addEventListener('click', function () {
    P.archivo('audio', null).then(function () {
      var a = motor.ajustes; mostrarAudio(null);
      motor.ajustar({ sonidoEstudio: a.sonidoEstudio === 'propio' ? 'campana' : a.sonidoEstudio, sonidoDescanso: a.sonidoDescanso === 'propio' ? 'marimba' : a.sonidoDescanso }); pintarAjustes();
    });
  });

  $('tz-tel-probar').addEventListener('click', function () {
    if (!motor.ajustes.telInicio) { $('tz-tel-error').hidden = false; $('tz-tel-error').textContent = 'Primero cargá la dirección para sonar.'; return; }
    motor.llamar(motor.ajustes.telInicio);
    preguntar('¿Sonó el teléfono?', el('p', null, 'El pedido ya salió. Puede tardar unos segundos.'), [['Detener', 'btn-primary', 'parar', true]]).then(function () { motor.llamar(motor.ajustes.telParar); });
  });

  /* Datos */
  $('tz-exportar').addEventListener('click', function () {
    if (!sesiones.length) { avisoSimple('No hay nada para descargar', 'Todavía no registraste ninguna sesión.'); return; }
    descargar(new Blob([P.aCSV(sesiones)], { type: 'text/csv;charset=utf-8' }), 'registro_de_estudio_' + P.dia(Date.now()) + '.csv');
  });
  $('tz-importar').addEventListener('click', function () { $('tz-importar-archivo').click(); });
  $('tz-importar-archivo').addEventListener('change', function () {
    var f = this.files[0]; this.value = '';
    if (!f) return;
    f.text().then(function (t) {
      var r = P.deCSV(t), malas = r.descartadas ? ' ' + plural(r.descartadas, 'fila no se pudo', 'filas no se pudieron') + ' leer.' : '';
      if (!r.sesiones.length) { avisoSimple('No se encontraron sesiones', 'El archivo tiene que ser un registro descargado desde este temporizador.' + malas); return; }
      var bot = [['Sumar al registro', 'btn-primary', 'sumar', true], ['Cancelar', 'seg-btn-ghost', 'no']];
      if (sesiones.length) bot.push(['Reemplazar el actual', 'tz-btn-peligro', 'reemplazar']);
      preguntar('Importar ' + plural(r.sesiones.length, 'sesión', 'sesiones'), el('p', null, 'Las que ya estén en tu registro no se repiten.' + malas), bot).then(function (v) {
        if (v !== 'sumar' && v !== 'reemplazar') return;
        if (v === 'reemplazar') P.guardar('sesiones', []);
        var n = P.agregarSesiones(r.sesiones); cambiar(motor);
        avisoSimple('Listo', n ? 'Se agregaron ' + plural(n, 'sesión', 'sesiones') + '.' : 'Esas sesiones ya estaban en el registro.');
      });
    });
  });
  $('tz-borrar').addEventListener('click', function () {
    if (!sesiones.length) { avisoSimple('No hay nada para borrar', 'Todavía no registraste ninguna sesión.'); return; }
    preguntar('¿Borrar todo el registro?', el('p', null, 'Se eliminan ' + plural(sesiones.length, 'sesión', 'sesiones') + ' de este navegador y no se pueden recuperar. Tus ajustes quedan.'),
      [['Descargar antes', 'btn-primary', 'bajar', true], ['Cancelar', 'seg-btn-ghost', 'no'], ['Borrar', 'tz-btn-peligro', 'si']]).then(function (v) {
      if (v === 'bajar') $('tz-exportar').click();
      if (v === 'si') { P.guardar('sesiones', []); cambiar(motor); if (!$('estadisticas').hidden) pintarEstadisticas(); }
    });
  });


  /* ─── 7. PANTALLA COMPLETA Y VENTANA FLOTANTE ────────────── */

  var bOcultar = $('tz-ocultar'), bPleno = $('tz-pleno'), bFlotar = $('tz-flotar'), lienzo = $('tz-fondo'), fondo = null, pleno = false;

  function pintarOcultar(M) {
    var si = M.ajustes.ocultar;
    if (bOcultar.getAttribute('aria-pressed') === String(si) && bOcultar.firstChild) return;
    bOcultar.setAttribute('aria-pressed', String(si));
    bOcultar.replaceChildren(icono(si ? 'ojoNo' : 'ojo'));
    bOcultar.title = si ? 'Mostrar los números' : 'Ocultar los números';
  }
  function alternarOcultar() { motor.ajustar({ ocultar: !motor.ajustes.ocultar }); pintarAjustes(); }
  bOcultar.addEventListener('click', alternarOcultar);

  /* La clase sola ya cubre la ventana: en iPhone no hay pantalla completa. */
  function verPleno(si) {
    pleno = si;
    pagina.classList.toggle('tz-en-pleno', si);
    document.documentElement.classList.toggle('tz-sin-scroll', si);
    bPleno.setAttribute('aria-pressed', String(si));
    bPleno.setAttribute('aria-label', si ? 'Salir de la pantalla completa' : 'Ver en pantalla completa');
    bPleno.title = si ? 'Salir (Esc)' : 'Pantalla completa';
    bPleno.replaceChildren(icono(si ? 'plenoNo' : 'pleno'));
    Array.prototype.forEach.call(document.body.children, function (n) { if (!n.contains(banda)) n.inert = si; });
    if (si && banda.requestFullscreen) banda.requestFullscreen().catch(function () { /* queda la clase */ });
    if (!si && document.fullscreenElement) document.exitFullscreen().catch(function () { /* ya salió */ });
    pintarFondo();
  }
  bPleno.addEventListener('click', function () { verPleno(!pleno); });
  document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && pleno) verPleno(false); });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && pleno && !dialogo.open) verPleno(false); });

  /* La imagen se dibuja en un lienzo: la política de seguridad del sitio no admite imágenes blob:. */
  function pintarFondo() {
    var si = pleno && !!fondo;
    lienzo.hidden = !si; banda.classList.toggle('tz-con-fondo', si);
    if (!si) return;
    var w = window.innerWidth, h = window.innerHeight, e = Math.max(w / fondo.width, h / fondo.height), dpr = Math.min(2, window.devicePixelRatio || 1);
    lienzo.width = w * dpr; lienzo.height = h * dpr;
    lienzo.getContext('2d').drawImage(fondo, (w - fondo.width * e) / 2 * dpr, (h - fondo.height * e) / 2 * dpr, fondo.width * e * dpr, fondo.height * e * dpr);
  }
  window.addEventListener('resize', function () { if (pleno) pintarFondo(); });
  function mostrarFondo(f) {
    $('tz-fondo-nombre').textContent = 'Imagen para la pantalla completa: ' + (f ? f.name || 'cargada' : 'ninguna') + '.';
    $('tz-fondo-quitar').hidden = !f;
    if (!f) { fondo = null; return Promise.resolve(true); }
    return createImageBitmap(f).then(function (b) { fondo = b; return true; }).catch(function () { fondo = null; return false; });
  }
  P.archivo('fondo').then(mostrarFondo).catch(function () { /* sin IndexedDB */ });
  $('tz-fondo-elegir').addEventListener('click', function () { $('tz-fondo-archivo').click(); });
  $('tz-fondo-archivo').addEventListener('change', function () {
    var f = this.files[0]; this.value = '';
    if (!f) return;
    if (f.size > 15 * 1048576) { avisoSimple('La imagen es muy pesada', 'Elegí una de hasta 15 MB.'); return; }
    mostrarFondo(f).then(function (bien) {
      if (!bien) { mostrarFondo(null); avisoSimple('No se pudo leer esa imagen', 'Probá con un archivo JPG, PNG o WebP.'); return; }
      return P.archivo('fondo', f);
    }).catch(function () { avisoSimple('No se pudo guardar', 'La imagen queda solo hasta que cierres la página.'); });
  });
  $('tz-fondo-quitar').addEventListener('click', function () { P.archivo('fondo', null).catch(function () { /* nada */ }); mostrarFondo(null); });

  /* Ventana flotante siempre a la vista (Document Picture-in-Picture). */
  if ('documentPictureInPicture' in window) {
    bFlotar.hidden = false;
    bFlotar.append(icono('flotar'));
    bFlotar.addEventListener('click', function () {
      if (flotante) { flotante.ventana.close(); return; }
      window.documentPictureInPicture.requestWindow({ width: 320, height: 200 }).then(function (v) {
        document.querySelectorAll('link[rel="stylesheet"]').forEach(function (l) { var c = v.document.createElement('link'); c.rel = 'stylesheet'; c.href = l.href; v.document.head.append(c); });
        v.document.documentElement.lang = 'es-AR'; v.document.title = 'Temporizador';
        var num = el('p', 'tz-flotante__n'), botones = el('div', 'tz-flotante__b'), m = molecula('tz-recorte-f');
        var caja = el('div', 'tz-flotante', [num, m.nodo, botones]);
        v.document.body.append(caja);
        flotante = {
          ventana: v, caja: caja,
          pasar: function (t) { num.textContent = t; num.hidden = motor.ajustes.ocultar && motor.estado.modo !== 'aviso'; var e = motor.estado; m.fijar(e.sube ? 1 : P.avance(e, motor.ahora())); },
          acciones: function (l) { botones.replaceChildren.apply(botones, l.slice(0, 2).map(function (x) { return boton(x[0], 'btn tz-btn' + (x[1] ? ' tz-btn--pleno' : ''), function () { x[2](); }); })); }
        };
        v.addEventListener('pagehide', function () { flotante = null; });
        pintarColor(motor); flotante.acciones(accionesDe(motor)); flotante.pasar(textoReloj(motor));
      }).catch(function () { avisoSimple('No se pudo abrir', 'El navegador no permitió la ventana flotante.'); });
    });
  }


  /* ─── 8. ATAJOS Y ARRANQUE ───────────────────────────────── */

  document.addEventListener('keydown', function (ev) {
    if (!motor.ajustes.atajos || ev.ctrlKey || ev.metaKey || ev.altKey || ev.repeat || dialogo.open) return;
    if (ev.target.closest('input, select, textarea, [contenteditable]')) return;
    var k = ev.key.toLowerCase(), e = motor.estado;
    if (k === ' ') {
      if (ev.target.closest('button, a, summary, [role="tab"]')) return;
      ev.preventDefault();
      accionesDe(motor)[0][2]();
    } else if (k === 's') { if (motor.sonando() || e.tel) motor.callar(); }
    else if (k === 'n') { if (e.modo !== 'listo' || e.fase !== 'estudio') motor.siguiente(false); }
    else if (k === 'f') verPleno(!pleno);
    else if (k === 'o') alternarOcultar();
  });

  bPleno.append(icono('pleno'));
  motor.iniciar();
  pintarAjustes();
  porAncla();
  window.addEventListener('storage', pintarAjustes);
  if (!P.persiste()) avisoSimple('Este navegador no guarda datos', 'En modo privado, o con el almacenamiento bloqueado, el reloj funciona pero el registro se pierde al cerrar la página.');
  /* Al pasar la medianoche, el registro sigue en «Hoy». */
  var hoyAntes = P.dia(Date.now());
  setInterval(function () { var h = P.dia(Date.now()); if (h !== hoyAntes) { if (diaVisto === hoyAntes) diaVisto = h; hoyAntes = h; cambiar(motor); pintarRegistro(); } }, 30000);
})();
