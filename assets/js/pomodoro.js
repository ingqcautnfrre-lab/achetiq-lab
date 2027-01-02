/* ============================================================
   AChETIQ — Temporizador Pomodoro: núcleo (pomodoro.js)
   ------------------------------------------------------------
   Idea y primera versión: Marcos A. Allasia, 2 de enero de 2027.

   Un solo núcleo para los tres lugares donde aparece el reloj:
     · la página del temporizador      assets/js/temporizador.js
     · el resto del sitio (píldora)    assets/js/temporizador-pildora.js
     · las guías de series resueltas   plantilla del motor de guías,
       que lleva una copia de este archivo (docs/TEMPORIZADOR.md §5)

   PRINCIPIOS
     1. La hora manda. El tiempo sale de comparar horas, nunca de
        contar segundos: si el navegador frena la pestaña, se
        recarga la página o se bloquea el teléfono, sigue bien.
     2. Todo queda en este dispositivo (localStorage). Las pestañas
        y las guías comparten el mismo reloj y el mismo registro.
     3. Sin dependencias ni archivos externos: los sonidos se
        sintetizan. Funciona sin conexión y desde file://.

   PARTES
     1. Almacén          leer y guardar, tolerante a datos dañados
     2. Estado del reloj funciones puras: (estado, ajustes, ahora)
     3. Registro         sesiones, reparto por día y hora, CSV
     4. Sonidos          Web Audio
     5. Motor            une lo anterior con la página
   ============================================================ */

(function (raiz) {
  'use strict';

  var MIN = 60000, DIA = 86400000;
  var MINIMO = MIN;            /* una sesión menor a un minuto no se registra */
  var CLAVE = 'achetiq-pomodoro-';


  /* ─── 1. ALMACÉN ─────────────────────────────────────────── */

  var memoria = {};            /* respaldo si el navegador no deja guardar */
  var persiste = true;

  function leer(nombre, respaldo) {
    var t = null;
    try { t = raiz.localStorage.getItem(CLAVE + nombre); } catch (_) { persiste = false; }
    if (t == null) t = memoria[nombre] == null ? null : memoria[nombre];
    if (t == null) return respaldo;
    try { return JSON.parse(t); } catch (_) {
      /* Dato ilegible: se aparta una copia y se sigue trabajando. */
      try { raiz.localStorage.setItem(CLAVE + nombre + '-ilegible', t); raiz.localStorage.removeItem(CLAVE + nombre); } catch (e) { /* nada */ }
      return respaldo;
    }
  }

  function guardar(nombre, valor) {
    var t = JSON.stringify(valor);
    memoria[nombre] = t;
    try { raiz.localStorage.setItem(CLAVE + nombre, t); persiste = true; return true; } catch (_) { persiste = false; return false; }
  }


  /* ─── Ajustes ────────────────────────────────────────────── */

  var POR_DEFECTO = {
    estudio: 25, corto: 5, largo: 15, cada: 4,
    cronometro: false, encadenar: false,
    sonidoEstudio: 'campana', sonidoDescanso: 'marimba', repetir: false, volumen: 70,
    notificar: false, pantalla: false, ocultar: false, atajos: true,
    meta: 0, color: 'licopeno', fondo: false,
    telEstudio: false, telDescanso: false, telInicio: '', telParar: ''
  };
  var LIMITES = { estudio: [1, 180], corto: [1, 60], largo: [1, 120], cada: [2, 8], volumen: [0, 100], meta: [0, 960] };
  var SONIDOS = { campana: 'Campana', cuenco: 'Cuenco', marimba: 'Marimba', timbre: 'Timbre de cocina', pulso: 'Pulso digital', propio: 'Audio propio', silencio: 'Silencio' };
  var COLORES = ['licopeno', 'cobalto', 'mauveina', 'viridian', 'ambar'];
  /* MacroDroid: el único destino externo que se admite. */
  var RE_TELEFONO = /^https:\/\/trigger\.macrodroid\.com\/[\w-]{8,80}\/[\w-]{1,80}$/;

  function normalizarAjustes(a) {
    var r = {};
    a = a && typeof a === 'object' ? a : {};
    Object.keys(POR_DEFECTO).forEach(function (k) {
      var v = a[k], d = POR_DEFECTO[k];
      if (typeof v !== typeof d) { r[k] = d; return; }
      if (LIMITES[k]) v = isFinite(v) ? Math.min(LIMITES[k][1], Math.max(LIMITES[k][0], Math.round(v))) : d;
      r[k] = v;
    });
    if (!SONIDOS[r.sonidoEstudio]) r.sonidoEstudio = POR_DEFECTO.sonidoEstudio;
    if (!SONIDOS[r.sonidoDescanso]) r.sonidoDescanso = POR_DEFECTO.sonidoDescanso;
    if (COLORES.indexOf(r.color) === -1) r.color = POR_DEFECTO.color;
    if (r.telInicio && !RE_TELEFONO.test(r.telInicio)) r.telInicio = '';
    if (r.telParar && !RE_TELEFONO.test(r.telParar)) r.telParar = '';
    return r;
  }


  /* ─── 2. ESTADO DEL RELOJ ────────────────────────────────────
     fase   'estudio' | 'corto' | 'largo'
     modo   'listo'  preparado, sin empezar
            'corre'  en marcha
            'pausa'  detenido, conserva lo hecho
            'aviso'  terminó la cuenta y espera una decisión
     sube   true: cuenta hacia arriba (cronómetro o «seguir de largo»)
     dur    duración del tramo en curso, en ms (si no sube)
     base   ms acumulados del tramo antes de la última marcha
     desde  hora en que arrancó la marcha actual (null si no corre)
     tramos [[inicio, fin], …] de estudio ya cerrados de esta sesión
     ciclo  bloques de estudio completos desde el último descanso largo
     hecho  el bloque llegó al final previsto
     vence  hora en que terminó la cuenta (modo «aviso»)
     latido última vez que alguna pestaña lo vio andar
     Todas las funciones devuelven un estado nuevo; no tocan el que
     reciben. */

  function duracion(fase, a) { return a[fase] * MIN; }

  function nuevoEstado(a, fase, previo) {
    fase = fase || 'estudio';
    return {
      v: 1, fase: fase, modo: 'listo', sube: fase === 'estudio' && a.cronometro, dur: duracion(fase, a),
      base: 0, desde: null, tramos: [], hecho: false, vence: null, latido: null,
      ciclo: previo ? previo.ciclo : 0, materia: previo ? previo.materia : '', tema: previo ? previo.tema : '',
      origen: previo ? previo.origen : 'sitio', dueno: previo ? previo.dueno : ''
    };
  }

  function copiar(e, cambios) {
    var r = {};
    Object.keys(e).forEach(function (k) { r[k] = e[k]; });
    Object.keys(cambios || {}).forEach(function (k) { r[k] = cambios[k]; });
    return r;
  }

  function estadoValido(e) {
    return !!e && e.v === 1 && /^(estudio|corto|largo)$/.test(e.fase) && /^(listo|corre|pausa|aviso)$/.test(e.modo) &&
      Array.isArray(e.tramos) && isFinite(e.base) && isFinite(e.dur) && (e.modo !== 'corre' || isFinite(e.desde) && e.desde !== null);
  }

  /* ms corridos del tramo en curso. Si la hora del equipo retrocede, no resta. */
  function corrido(e, ahora) { return e.base + (e.modo === 'corre' ? Math.max(0, ahora - e.desde) : 0); }
  function restante(e, ahora) { return Math.max(0, e.dur - corrido(e, ahora)); }
  function terminaEn(e) { return e.modo === 'corre' && !e.sube ? e.desde + e.dur - e.base : null; }
  function avance(e, ahora) {
    if (e.modo === 'aviso') return 1;
    return e.dur > 0 ? Math.min(1, corrido(e, ahora) / e.dur) : 0;
  }
  /* ms de estudio de la sesión: los tramos cerrados y el que corre. */
  function estudiado(e, ahora) {
    if (e.fase !== 'estudio') return 0;
    return e.tramos.reduce(function (s, t) { return s + t[1] - t[0]; }, 0) + (e.modo === 'corre' ? Math.max(0, ahora - e.desde) : 0);
  }

  function cerrarTramo(e, hasta) {
    if (e.modo !== 'corre') return e.tramos;
    return e.fase === 'estudio' && hasta > e.desde ? e.tramos.concat([[e.desde, hasta]]) : e.tramos;
  }

  function empezar(e, ahora) {
    if (e.modo !== 'listo' && e.modo !== 'pausa') return e;
    return copiar(e, { modo: 'corre', desde: ahora, latido: ahora });
  }

  function pausar(e, ahora) {
    if (e.modo !== 'corre') return e;
    return copiar(e, { modo: 'pausa', base: corrido(e, ahora), tramos: cerrarTramo(e, ahora), desde: null });
  }

  /* La cuenta llegó a cero: el estudio se acredita hasta la hora
     prevista, aunque la página se haya enterado más tarde. */
  function vencer(e, ahora) {
    var fin = terminaEn(e);
    if (fin === null || ahora < fin) return e;
    return copiar(e, { modo: 'aviso', base: e.dur, tramos: cerrarTramo(e, fin), desde: null, vence: fin, hecho: true });
  }

  function sumar(e, ahora, minutos) {
    if (e.modo === 'aviso') return copiar(e, { modo: 'corre', sube: false, dur: minutos * MIN, base: 0, desde: ahora, vence: null, latido: ahora });
    if (e.sube) return e;
    return copiar(e, { dur: e.dur + minutos * MIN });
  }

  function seguirDeLargo(e, ahora) {
    if (e.modo !== 'aviso' || e.fase !== 'estudio') return e;
    return copiar(e, { modo: 'corre', sube: true, base: 0, desde: ahora, vence: null, latido: ahora });
  }

  /* Sesión a registrar, o null si no llega al minuto. */
  function sesionDe(e, ahora) {
    if (e.fase !== 'estudio') return null;
    var t = cerrarTramo(e, ahora).map(function (x) { return [Math.round(x[0]), Math.round(x[1])]; });
    var total = t.reduce(function (s, x) { return s + x[1] - x[0]; }, 0);
    if (total < MINIMO) return null;
    var s = { id: identificador(t[0][0]), t: t, m: e.materia || '', o: e.origen || 'sitio' };
    if (e.tema) s.x = e.tema;
    return s;
  }

  /* Deja la fase actual y prepara la que sigue. Un bloque cuenta para
     el descanso largo si llegó al final (o si era cronómetro). */
  function siguiente(e, ahora, a) {
    var s = sesionDe(e, ahora), ciclo = e.ciclo, fase;
    if (e.fase === 'estudio') {
      if (e.hecho || (e.sube && s)) ciclo += 1;
      fase = ciclo >= a.cada ? 'largo' : 'corto';
    } else {
      if (e.fase === 'largo') ciclo = 0;
      fase = 'estudio';
    }
    return { estado: copiar(nuevoEstado(a, fase, e), { ciclo: ciclo }), sesion: s };
  }

  function cambiarFase(e, ahora, a, fase) {
    return { estado: nuevoEstado(a, fase, e), sesion: sesionDe(e, ahora) };
  }

  /* Cambio de duraciones con el reloj preparado: se aplica ya. En
     marcha o en pausa, rige desde el próximo bloque. */
  function aplicarAjustes(e, a) {
    return e.modo === 'listo' ? copiar(nuevoEstado(a, e.fase, e), {}) : e;
  }


  /* ─── 3. REGISTRO ────────────────────────────────────────── */

  function identificador(ms) { return Math.round(ms).toString(36) + '-' + Math.random().toString(36).slice(2, 7); }
  function dos(n) { return (n < 10 ? '0' : '') + n; }
  function dia(ms) { var d = new Date(ms); return d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate()); }
  function aFecha(iso) { var p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function sumarDias(iso, n) { var d = aFecha(iso); d.setDate(d.getDate() + n); return dia(d.getTime()); }
  function diasEntre(a, b) { return Math.round((aFecha(b) - aFecha(a)) / DIA); }
  function segundos(s) { return Math.round(s.t.reduce(function (n, x) { return n + x[1] - x[0]; }, 0) / 1000); }
  function inicio(s) { return s.t[0][0]; }
  function fin(s) { return s.t[s.t.length - 1][1]; }

  function sesionValida(s) {
    return !!s && typeof s === 'object' && Array.isArray(s.t) && s.t.length > 0 &&
      s.t.every(function (x) { return Array.isArray(x) && isFinite(x[0]) && isFinite(x[1]) && x[1] > x[0] && x[1] - x[0] <= DIA; });
  }

  function leerSesiones() {
    var l = leer('sesiones', []);
    return (Array.isArray(l) ? l : []).filter(sesionValida).map(function (s) {
      return { id: String(s.id || identificador(s.t[0][0])), t: s.t, m: typeof s.m === 'string' ? s.m : '', x: typeof s.x === 'string' ? s.x : undefined, o: s.o || 'sitio' };
    });
  }

  /* Se vuelve a leer justo antes de escribir: dos pestañas no se pisan. */
  function agregarSesiones(nuevas) {
    var l = leerSesiones(), hay = {};
    l.forEach(function (s) { hay[s.id] = 1; hay[huella(s)] = 1; });
    nuevas = nuevas.filter(function (s) {
      if (!sesionValida(s) || hay[s.id] || hay[huella(s)]) return false;
      hay[s.id] = hay[huella(s)] = 1;
      return true;
    });
    l = l.concat(nuevas).sort(function (a, b) { return inicio(a) - inicio(b); });
    guardar('sesiones', l);
    return nuevas.length;
  }
  /* Misma materia, mismo minuto de cierre y misma duración: es la misma sesión. */
  function huella(s) { return Math.floor(fin(s) / MIN) + '|' + segundos(s) + '|' + s.m; }

  function cambiarSesion(id, cambios) {
    guardar('sesiones', leerSesiones().map(function (s) { return s.id === id ? copiar(s, cambios) : s; }));
  }
  function quitarSesion(id) {
    guardar('sesiones', leerSesiones().filter(function (s) { return s.id !== id; }));
  }

  /* Reparte cada tramo en el día y la hora en que ocurrió: lo estudiado
     de 23:30 a 0:30 son 30 min de cada día. Llama fn(iso, hora, ms, sesion). */
  function repartir(sesiones, fn) {
    sesiones.forEach(function (s) {
      s.t.forEach(function (x) {
        var a = x[0];
        while (a < x[1]) {
          var d = new Date(a), corte = new Date(a);
          corte.setMinutes(60, 0, 0);
          var b = Math.min(x[1], corte.getTime());
          if (b <= a) b = x[1];
          fn(dia(a), d.getHours(), b - a, s);
          a = b;
        }
      });
    });
  }

  function resumen(sesiones, ahora) {
    var hoy = dia(ahora), dias = {}, r;
    repartir(sesiones, function (iso, h, ms) { dias[iso] = (dias[iso] || 0) + ms; });
    Object.keys(dias).forEach(function (k) { if (dias[k] < MINIMO) delete dias[k]; });
    var lista = Object.keys(dias).sort(), racha = 0, mejor = 0, corre = 0, previo = null, mejorDia = null;
    lista.forEach(function (d) {
      corre = previo && diasEntre(previo, d) === 1 ? corre + 1 : 1;
      if (corre > mejor) mejor = corre;
      if (!mejorDia || dias[d] > dias[mejorDia]) mejorDia = d;
      previo = d;
    });
    /* Hoy todavía puede sumarse: la racha no se corta hasta mañana. */
    var c = dias[hoy] ? hoy : sumarDias(hoy, -1);
    while (dias[c]) { racha += 1; c = sumarDias(c, -1); }
    var lunes = sumarDias(hoy, -((aFecha(hoy).getDay() + 6) % 7)), semana = 0, anterior = 0;
    lista.forEach(function (d) {
      var n = diasEntre(lunes, d);
      if (n >= 0 && n < 7) semana += dias[d]; else if (n >= -7 && n < 0) anterior += dias[d];
    });
    var larga = sesiones.reduce(function (m, s) { return !m || segundos(s) > segundos(m) ? s : m; }, null);
    r = { dias: dias, hoy: dias[hoy] || 0, racha: racha, mejorRacha: mejor, semana: semana, semanaAnterior: anterior, lunes: lunes,
      mejorDia: mejorDia, total: lista.reduce(function (s, d) { return s + dias[d]; }, 0), diasConEstudio: lista.length, sesiones: sesiones.length, larga: larga };
    return r;
  }

  /* CSV: las cinco columnas de la primera versión, en el mismo orden, y
     otras dos al final. Un archivo de cualquiera de las dos se importa. */
  var CABECERA = ['Fecha', 'Hora', 'Duracion_segundos', 'duracion_horas', 'Materia', 'Tema', 'Tramos'];
  function celda(v) {
    v = String(v == null ? '' : v);
    /* Una planilla ejecuta lo que empieza con = + - @: se neutraliza. */
    if (/^[=+\-@\t]/.test(v)) v = "'" + v;
    return /[;"\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
  }
  function aCSV(sesiones) {
    return '\uFEFF' + [CABECERA].concat(sesiones.map(function (s) {
      var d = new Date(fin(s)), seg = segundos(s);
      return [d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear(), dos(d.getHours()) + ':' + dos(d.getMinutes()), seg,
        (seg / 3600).toFixed(2).replace('.', ','), s.m || 'Sin materia', s.x || '', s.t.map(function (x) { return x.join('-'); }).join(' ')];
    })).map(function (f) { return f.map(celda).join(';'); }).join('\r\n');
  }
  function filasCSV(texto) {
    var filas = [], fila = [], v = '', com = false, i, c;
    texto = String(texto).replace(/^\uFEFF/, '');
    for (i = 0; i < texto.length; i++) {
      c = texto[i];
      if (com) { if (c === '"') { if (texto[i + 1] === '"') { v += '"'; i++; } else com = false; } else v += c; }
      else if (c === '"' && v === '') com = true;
      else if (c === ';') { fila.push(v); v = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && texto[i + 1] === '\n') i++; fila.push(v); filas.push(fila); fila = []; v = ''; }
      else v += c;
    }
    if (v !== '' || fila.length) { fila.push(v); filas.push(fila); }
    return filas.filter(function (f) { return f.some(function (x) { return x.trim() !== ''; }); });
  }
  /* «14:05», «2:05 p. m.», «02:05 PM» → minutos del día. */
  function minutosDe(hora) {
    var m = /^\s*(\d{1,2})[:.](\d{2})(?::\d{2})?\s*([ap])?/i.exec(String(hora).replace(/\u202f|\u00a0/g, ' '));
    if (!m) return null;
    var h = +m[1], p = (m[3] || '').toLowerCase();
    if (p === 'p' && h < 12) h += 12;
    if (p === 'a' && h === 12) h = 0;
    return h < 24 && +m[2] < 60 ? h * 60 + +m[2] : null;
  }
  function deCSV(texto, ahora) {
    var buenas = [], malas = 0;
    filasCSV(texto).slice(1).forEach(function (f) {
      var p = /^\s*(\d{1,2})\/(\d{1,2})\/(\d{4})\s*$/.exec(f[0] || ''), min = minutosDe(f[1] || ''), seg = parseInt(f[2], 10);
      var limpia = function (x) { return String(x || '').replace(/^'(?=[=+\-@\t])/, '').trim().slice(0, 120); };
      var s = null, d;
      if (p && min !== null && seg >= 1 && seg <= 86400) {
        d = new Date(+p[3], +p[2] - 1, +p[1], 0, min);
        if (d.getMonth() === +p[2] - 1 && d.getTime() <= (ahora || Date.now()) + DIA) {
          var t = (f[6] || '').trim().split(/\s+/).map(function (x) { return x.split('-').map(Number); });
          s = { t: t, m: limpia(f[4]), o: 'importada' };
          if (!sesionValida(s) || Math.abs(segundos(s) - seg) > 2) s.t = [[d.getTime() - seg * 1000, d.getTime()]];
          if (s.m === 'Sin materia') s.m = '';
          if (limpia(f[5])) s.x = limpia(f[5]);
          s.id = identificador(s.t[0][0]);
        }
      }
      if (s && sesionValida(s)) buenas.push(s); else malas += 1;
    });
    return { sesiones: buenas, descartadas: malas };
  }


  /* ─── Textos de tiempo ───────────────────────────────────── */

  /* «25:00», «1:05:09». La cuenta atrás redondea hacia arriba: muestra
     25:00 al empezar y 0:00 solo cuando terminó. */
  function reloj(ms, sube) {
    var s = Math.max(0, sube ? Math.floor(ms / 1000) : Math.ceil(ms / 1000));
    var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
    return (h ? h + ':' + dos(m) : dos(m)) + ':' + dos(s % 60);
  }
  /* «45 min», «2 h», «1 h 20 min». */
  function tiempo(ms) {
    var m = Math.floor(ms / MIN + 1e-6), h = Math.floor(m / 60);
    m = m % 60;
    return h ? h + ' h' + (m ? ' ' + m + ' min' : '') : m + ' min';
  }
  function horaDe(ms) { var d = new Date(ms); return dos(d.getHours()) + ':' + dos(d.getMinutes()); }


  /* ─── 4. SONIDOS ─────────────────────────────────────────────
     Cada sonido es una lista de golpes [segundo, frecuencia, fuerza] y
     un timbre: parciales [razón, fuerza, caída en segundos]. Las
     razones son las de cada instrumento (campana, barra, cuenco). */

  var TIMBRES = {
    campana: { parciales: [[0.5, 0.35, 3.2], [1, 0.7, 2.6], [1.19, 0.35, 1.9], [1.5, 0.28, 1.5], [2, 0.5, 1.3], [2.67, 0.18, 0.8], [4.1, 0.1, 0.4]], golpes: [[0, 622, 1], [1.15, 523, 0.9]], dura: 4.2 },
    cuenco: { parciales: [[1, 0.8, 5.5], [1.006, 0.5, 5.5], [2.76, 0.4, 3.4], [2.78, 0.2, 3.4], [5.3, 0.16, 1.8]], golpes: [[0, 233, 1]], dura: 5.8 },
    marimba: { parciales: [[1, 1, 0.75], [3.93, 0.26, 0.28], [9.2, 0.08, 0.09]], golpes: [[0, 523.25, 0.9], [0.17, 659.25, 0.9], [0.34, 783.99, 0.95], [0.62, 1046.5, 1]], dura: 1.7 },
    timbre: { parciales: [[1, 0.55, 0.16], [1.47, 0.4, 0.12], [2.3, 0.22, 0.08]], golpes: (function () { var g = []; for (var i = 0; i < 36; i++) g.push([i * 0.05, 1870, i > 30 ? 1 - (i - 30) * 0.15 : 0.9]); return g; })(), dura: 2.1 },
    pulso: { parciales: [[1, 0.7, 0.14], [2, 0.16, 0.1]], golpes: [[0, 880, 1], [0.2, 880, 1], [0.4, 880, 1], [1, 880, 1], [1.2, 880, 1], [1.4, 880, 1]], dura: 1.8 }
  };

  var contexto = null, suena = null;

  function audio() {
    var C = raiz.AudioContext || raiz.webkitAudioContext;
    if (!C) return null;
    if (!contexto) { try { contexto = new C(); } catch (_) { return null; } }
    return contexto;
  }
  /* El navegador solo deja sonar después de un gesto: se llama al pulsar. */
  function despertarAudio() { var c = audio(); if (c && c.state !== 'running' && c.resume) c.resume().catch(function () { /* hará falta otro gesto */ }); }

  function callar() {
    if (!suena) return;
    clearTimeout(suena.reloj);
    var g = suena.salida, c = contexto;
    try { g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, 0.03); } catch (_) { /* ya cerrado */ }
    suena.nodos.forEach(function (n) { try { n.stop(c.currentTime + 0.2); } catch (_) { /* ya terminó */ } });
    suena = null;
  }

  /* Devuelve false si no pudo sonar. «propio» es un AudioBuffer. */
  function tocar(nombre, volumen, repetir, propio) {
    callar();
    var c = audio();
    if (!c || nombre === 'silencio') return nombre === 'silencio';
    if (c.state !== 'running') { despertarAudio(); }
    if (nombre === 'propio' && !propio) nombre = 'campana';
    var salida = c.createGain(), yo = { salida: salida, nodos: [], reloj: null }, limite = Date.now() + 5 * MIN;
    salida.gain.value = Math.pow(Math.max(0, Math.min(100, volumen)) / 100, 2) * 0.9;
    salida.connect(c.destination);
    suena = yo;
    function vuelta() {
      if (suena !== yo) return;
      var t0 = c.currentTime + 0.03, dura;
      yo.nodos = [];
      if (nombre === 'propio') {
        var f = c.createBufferSource();
        f.buffer = propio; f.connect(salida); f.start(t0); yo.nodos.push(f); dura = propio.duration;
      } else {
        var T = TIMBRES[nombre] || TIMBRES.campana;
        dura = T.dura;
        T.golpes.forEach(function (g) {
          T.parciales.forEach(function (p) {
            var o = c.createOscillator(), e = c.createGain(), t = t0 + g[0];
            o.frequency.value = g[1] * p[0];
            e.gain.setValueAtTime(0, t);
            e.gain.linearRampToValueAtTime(0.32 * g[2] * p[1], t + 0.004);
            e.gain.exponentialRampToValueAtTime(0.0001, t + p[2]);
            o.connect(e); e.connect(salida); o.start(t); o.stop(t + p[2] + 0.02); yo.nodos.push(o);
          });
        });
      }
      /* Repetición con tope de cinco minutos, por si no hay nadie. */
      yo.reloj = setTimeout(function () { if (suena !== yo) return; if (repetir && Date.now() < limite) vuelta(); else suena = null; }, (dura + 0.7) * 1000);
    }
    vuelta();
    return c.state === 'running';
  }

  /* Archivos propios (audio y fondo), en IndexedDB. */
  function base() {
    return new Promise(function (ok, mal) {
      if (!raiz.indexedDB) { mal(new Error('sin IndexedDB')); return; }
      var p = raiz.indexedDB.open('achetiq-pomodoro', 1);
      p.onupgradeneeded = function () { p.result.createObjectStore('archivos'); };
      p.onsuccess = function () { ok(p.result); };
      p.onerror = function () { mal(p.error); };
    });
  }
  function archivo(clave, valor) {          /* sin valor lee; con null borra */
    return base().then(function (b) {
      return new Promise(function (ok, mal) {
        var t = b.transaction('archivos', valor === undefined ? 'readonly' : 'readwrite'), s = t.objectStore('archivos'), p;
        if (valor === undefined) p = s.get(clave); else if (valor === null) s.delete(clave); else s.put(valor, clave);
        t.oncomplete = function () { b.close(); ok(p ? p.result : valor); };
        t.onerror = t.onabort = function () { b.close(); mal(t.error); };
      });
    });
  }
  function audioPropio() {
    return archivo('audio').then(function (f) {
      if (!f || !audio()) return null;
      return f.arrayBuffer().then(function (b) { return audio().decodeAudioData(b); });
    }).catch(function () { return null; });
  }


  /* ─── 5. MOTOR ───────────────────────────────────────────────
     opciones
       origen     'sitio' | 'guia'
       latido     dirección del trabajador que marca el paso (opcional)
       telefono   false donde la política de seguridad no admite el pedido a MacroDroid
       alCambiar  función(motor) tras cada cambio de estado o de datos
       alPasar    función(motor) cuatro veces por segundo, mientras corre
       alAvisar   función(motor, fase) cuando termina una cuenta
     Con varias pestañas abiertas suena una sola: la última donde se
     pulsó algo. Si esa se cerró, avisa cualquiera de las otras. */

  /* Identidad de la pestaña: se conserva al recargar. */
  function pestana() {
    var id = null;
    try { id = raiz.sessionStorage.getItem(CLAVE + 'pestana'); } catch (_) { /* nada */ }
    if (!id) { id = identificador(Date.now()); try { raiz.sessionStorage.setItem(CLAVE + 'pestana', id); } catch (_) { /* nada */ } }
    return id;
  }

  function crearMotor(op) {
    var YO = pestana(), trabajador = null, pulso = null, guardia = null, deshacer = null;
    var M = {
      ajustes: normalizarAjustes(leer('ajustes', null)),
      estado: null, sinSonido: false, pendiente: null,
      ahora: function () { return Date.now(); }
    };

    function cargar() {
      var e = leer('estado', null);
      M.estado = estadoValido(e) ? e : nuevoEstado(M.ajustes, 'estudio', null);
    }
    function avisar() { if (op.alCambiar) op.alCambiar(M); }
    function fijar(e) { M.estado = e; guardar('estado', e); pasoActivo(); avisar(); }
    function anotar(s) { if (s) agregarSesiones([s]); return s; }

    /* ── Gestos de la persona ── */
    function gesto(fn) {
      return function () {
        despertarAudio();
        cargar();                             /* otra pestaña pudo cambiarlo */
        revisar(true);
        deshacer = null;
        var e = fn.apply(null, arguments);
        if (e) fijar(copiar(e, { dueno: YO }));
      };
    }
    function silenciar() {
      callar();
      if (M.estado.tel) { llamar(M.ajustes.telParar); M.estado = copiar(M.estado, { tel: false }); }
    }
    M.empezar = gesto(function () { silenciar(); if (M.ajustes.pantalla) retenerPantalla(); return empezar(copiar(M.estado, { origen: M.estado.modo === 'listo' ? op.origen : M.estado.origen }), M.ahora()); });
    M.pausar = gesto(function () { silenciar(); soltarPantalla(); return pausar(M.estado, M.ahora()); });
    M.sumar = gesto(function (n) { silenciar(); return sumar(M.estado, M.ahora(), n); });
    M.seguirDeLargo = gesto(function () { silenciar(); return seguirDeLargo(M.estado, M.ahora()); });
    /* Cierra la fase actual (registra el estudio) y pasa a la que sigue. */
    M.siguiente = gesto(function (arrancar) {
      silenciar();
      var r = siguiente(M.estado, M.ahora(), M.ajustes);
      anotar(r.sesion);
      if (!arrancar) soltarPantalla();
      return arrancar ? empezar(r.estado, M.ahora()) : r.estado;
    });
    M.cambiarFase = gesto(function (fase) {
      silenciar(); soltarPantalla();
      var r = cambiarFase(M.estado, M.ahora(), M.ajustes, fase);
      anotar(r.sesion);
      return r.estado;
    });
    M.descartar = gesto(function () {
      silenciar(); soltarPantalla();
      var antes = pausar(M.estado, M.ahora());
      deshacer = estudiado(antes, M.ahora()) >= MINIMO ? antes : null;
      var e = nuevoEstado(M.ajustes, M.estado.fase, M.estado);
      setTimeout(avisar, 0);
      return e;
    });
    M.puedeDeshacer = function () { return deshacer; };
    M.deshacer = function () { var d = deshacer; deshacer = null; if (d) fijar(copiar(d, { dueno: YO })); };
    M.callar = function () { cargar(); silenciar(); guardar('estado', M.estado); avisar(); };
    M.etiquetar = function (materia, tema) {
      cargar();
      fijar(copiar(M.estado, { materia: String(materia == null ? M.estado.materia : materia).slice(0, 120), tema: String(tema == null ? M.estado.tema : tema).slice(0, 120) }));
    };
    M.ajustar = function (cambios) {
      M.ajustes = normalizarAjustes(copiar(M.ajustes, cambios));
      guardar('ajustes', M.ajustes);
      cargar();
      fijar(aplicarAjustes(M.estado, M.ajustes));
    };
    M.probarSonido = function (nombre) {
      despertarAudio();
      if (nombre === 'propio') return audioPropio().then(function (b) { return !!b && tocar('propio', M.ajustes.volumen, false, b); });
      return Promise.resolve(tocar(nombre, M.ajustes.volumen, false));
    };
    M.sonando = function () { return !!suena; };

    /* ── Cuenta hacia arriba con la página cerrada: el tiempo puede ser
       estudio o un olvido. Se pregunta en vez de suponer. ── */
    M.resolverHueco = gesto(function (contar) {
      var h = M.pendiente, e = M.estado;
      M.pendiente = null;
      if (!h || contar || e.modo !== 'corre') return copiar(e, { latido: M.ahora() });
      return copiar(pausar(e, h.desde), { latido: M.ahora() });
    });

    /* ── Paso del tiempo ── */
    function revisar(mudo) {
      var e = M.estado, ahora = M.ahora(), f = terminaEn(e);
      if (e.modo !== 'corre') return;
      if (f !== null && ahora >= f) {
        /* Suena la pestaña dueña; las demás le dan tres segundos. */
        if (!mudo && e.dueno && e.dueno !== YO && ahora < f + 3000) return;
        cargar();
        if (M.estado.modo !== 'corre' || terminaEn(M.estado) !== f) { avisar(); return; }
        termino(vencer(M.estado, ahora), ahora - f, mudo);
        return;
      }
      if (e.sube && e.latido && ahora - e.latido > 10 * MIN && !M.pendiente) {
        M.pendiente = { desde: e.latido, hasta: ahora };
        avisar();
        return;
      }
      if (!M.pendiente && ahora - (e.latido || 0) > 15000) { cargar(); if (M.estado.modo === 'corre') { M.estado = copiar(M.estado, { latido: ahora }); guardar('estado', M.estado); } }
    }

    function termino(e, tarde, mudo) {
      var a = M.ajustes, estudio = e.fase === 'estudio', reciente = tarde < MIN;
      if (op.telefono !== false && (estudio ? a.telEstudio : a.telDescanso)) { if (reciente) { llamar(a.telInicio); e = copiar(e, { tel: true }); } }
      /* Encadenar: solo si se está ahí; tras una ausencia, espera. */
      if (a.encadenar && reciente && !mudo) {
        var r = siguiente(e, M.ahora(), a);
        anotar(r.sesion);
        e = empezar(copiar(r.estado, { tel: e.tel }), M.ahora());
      }
      fijar(e);
      if (!mudo && reciente) alarma(estudio);
      if (op.alAvisar) op.alAvisar(M, estudio ? 'estudio' : 'descanso', tarde);
    }

    function alarma(estudio) {
      var a = M.ajustes, n = estudio ? a.sonidoEstudio : a.sonidoDescanso, rep = a.repetir && !a.encadenar;
      var luego = function (bien) { M.sinSonido = !bien; avisar(); };
      if (n === 'propio') audioPropio().then(function (b) { luego(tocar(b ? 'propio' : 'campana', a.volumen, rep, b)); });
      else luego(tocar(n, a.volumen, rep));
      var n2 = raiz.navigator, tocada = !n2.userActivation || n2.userActivation.hasBeenActive;
      if (n2.vibrate && tocada) n2.vibrate(estudio ? [300, 120, 300] : [180, 90, 180]);
      if (a.notificar && raiz.Notification && raiz.Notification.permission === 'granted') {
        try {
          var aviso = new raiz.Notification(estudio ? 'Terminó el bloque de estudio' : 'Terminó el descanso', {
            body: estudio ? (M.estado.materia ? M.estado.materia + '. ' : '') + 'Hora de descansar.' : 'A seguir estudiando.', tag: 'achetiq-pomodoro', icon: op.icono
          });
          aviso.onclick = function () { raiz.focus(); aviso.close(); };
        } catch (_) { /* Android solo admite avisos desde un service worker */ }
      }
    }
    /* Aviso al teléfono (MacroDroid): pedido simple, sin datos ni respuesta. */
    function llamar(url) {
      if (op.telefono === false || !RE_TELEFONO.test(url || '') || !raiz.fetch) return;
      raiz.fetch(url, { mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer' }).catch(function () { /* sin conexión */ });
    }
    M.llamar = llamar;

    /* ── Pantalla encendida ── */
    function retenerPantalla() {
      var n = raiz.navigator;
      if (guardia || !n.wakeLock || raiz.document.hidden) return;
      n.wakeLock.request('screen').then(function (g) { guardia = g; g.addEventListener('release', function () { guardia = null; }); }).catch(function () { /* batería baja o sin permiso */ });
    }
    function soltarPantalla() { if (guardia) { guardia.release().catch(function () { /* ya suelta */ }); guardia = null; } }

    /* ── Marcapasos. Los temporizadores de una pestaña oculta se frenan
       hasta una vez por minuto; los de un trabajador, no. ── */
    function paso() { revisar(false); if (op.alPasar) op.alPasar(M); }
    function pasoActivo() {
      var hace = M.estado.modo === 'corre';
      if (hace && !pulso && !trabajador) {
        try {
          if (op.latido && raiz.Worker) {
            trabajador = new raiz.Worker(op.latido);
            trabajador.onmessage = paso;
            trabajador.onerror = function () { trabajador = null; op.latido = null; pasoActivo(); };
          }
        } catch (_) { trabajador = null; op.latido = null; }
        if (!trabajador) pulso = setInterval(paso, 250);
      } else if (!hace) {
        if (pulso) { clearInterval(pulso); pulso = null; }
        if (trabajador) { trabajador.terminate(); trabajador = null; }
      }
    }

    M.iniciar = function () {
      cargar();
      var d = raiz.document;
      raiz.addEventListener('storage', function (ev) {
        if (ev.key !== null && ev.key.indexOf(CLAVE) !== 0) return;
        M.ajustes = normalizarAjustes(leer('ajustes', null));
        cargar();
        /* Se decidió en otra pestaña: acá deja de sonar. */
        if (M.estado.dueno !== YO && M.estado.modo !== 'aviso') callar();
        if (M.estado.modo !== 'corre') M.pendiente = null;
        pasoActivo(); avisar();
      });
      d.addEventListener('visibilitychange', function () {
        if (d.hidden) return;
        cargar(); revisar(false);
        if (M.ajustes.pantalla && M.estado.modo === 'corre') retenerPantalla();
        pasoActivo(); avisar();
      });
      ['pointerdown', 'keydown'].forEach(function (t) { d.addEventListener(t, function () { if (M.estado.modo === 'corre' || contexto) despertarAudio(); }, { passive: true }); });
      revisar(false);
      pasoActivo();
      avisar();
      return M;
    };
    return M;
  }


  /* ─── Molécula de licopeno ───────────────────────────────────
     (6E,8E,10E,12E,14E,16E,18E,20E,22E,24E,26E)-2,6,10,14,19,23,27,31-
     octametildotriaconta-2,6,8,10,12,14,16,18,20,22,24,26,30-trideca-
     eno, C40H56 (ChEBI 15948). Cadena de 32 carbonos en zigzag, toda
     trans; once de sus trece dobles enlaces están conjugados y le dan
     el rojo al tomate. Es la barra de avance del temporizador. */
  var LICOPENO = { cadena: 32, metilos: [2, 6, 10, 14, 19, 23, 27, 31], dobles: [2, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 30] };
  function licopeno(paso, margen) {
    var dx = paso, dy = paso * 0.577, m = margen == null ? dy * 0.6 : margen, alto = dy * 3.1 + m * 2, medio = alto / 2;
    var P = function (i) { return [m + (i - 1) * dx, medio + (i % 2 ? dy / 2 : -dy / 2)]; };
    var n = function (v) { return Math.round(v * 100) / 100; }, d = '', i, a, b;
    for (i = 1; i <= LICOPENO.cadena; i++) { a = P(i); d += (i === 1 ? 'M' : 'L') + n(a[0]) + ' ' + n(a[1]); }
    LICOPENO.metilos.forEach(function (k) { a = P(k); d += 'M' + n(a[0]) + ' ' + n(a[1]) + 'V' + n(a[1] + (k % 2 ? 1 : -1) * dy * 1.05); });
    /* Segunda línea del doble enlace: paralela, más corta, hacia adentro del zigzag. */
    LICOPENO.dobles.forEach(function (k) {
      a = P(k); b = P(k + 1);
      var ux = b[0] - a[0], uy = b[1] - a[1], L = Math.sqrt(ux * ux + uy * uy), s = (k % 2 ? 1 : 1) * L * 0.16, lado = k % 2 ? 1 : -1;
      var px = -uy / L * s * lado, py = ux / L * s * lado;
      d += 'M' + n(a[0] + ux * 0.14 + px) + ' ' + n(a[1] + uy * 0.14 + py) + 'L' + n(b[0] - ux * 0.14 + px) + ' ' + n(b[1] - uy * 0.14 + py);
    });
    return { d: d, ancho: n(m * 2 + dx * (LICOPENO.cadena - 1)), alto: n(alto), margen: n(m) };
  }


  var api = {
    MIN: MIN, DIA: DIA, POR_DEFECTO: POR_DEFECTO, LIMITES: LIMITES, SONIDOS: SONIDOS, COLORES: COLORES, RE_TELEFONO: RE_TELEFONO, CLAVE: CLAVE,
    leer: leer, guardar: guardar, persiste: function () { return persiste; }, normalizarAjustes: normalizarAjustes,
    nuevoEstado: nuevoEstado, estadoValido: estadoValido, corrido: corrido, restante: restante, terminaEn: terminaEn, avance: avance, estudiado: estudiado,
    empezar: empezar, pausar: pausar, vencer: vencer, sumar: sumar, seguirDeLargo: seguirDeLargo, sesionDe: sesionDe, siguiente: siguiente, cambiarFase: cambiarFase, aplicarAjustes: aplicarAjustes,
    leerSesiones: leerSesiones, agregarSesiones: agregarSesiones, cambiarSesion: cambiarSesion, quitarSesion: quitarSesion, identificador: identificador,
    repartir: repartir, resumen: resumen, segundos: segundos, inicio: inicio, fin: fin, dia: dia, aFecha: aFecha, sumarDias: sumarDias, diasEntre: diasEntre,
    aCSV: aCSV, deCSV: deCSV, reloj: reloj, tiempo: tiempo, horaDe: horaDe, dos: dos,
    archivo: archivo, audioPropio: audioPropio, licopeno: licopeno, crearMotor: crearMotor
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.AChETIQPomodoro = api;
})(typeof window === 'object' ? window : globalThis);
