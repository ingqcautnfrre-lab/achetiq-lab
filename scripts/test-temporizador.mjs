/* Pruebas del núcleo del temporizador (assets/js/pomodoro.js): npm run test:temporizador
   La hora local se fija en Resistencia para que los casos de medianoche no dependan de la máquina. */
process.env.TZ = 'America/Argentina/Cordoba';
import { test } from 'node:test';
import assert from 'node:assert/strict';
await import('../assets/js/pomodoro.js');
const P = globalThis.AChETIQPomodoro;
const A = P.normalizarAjustes({});
const MIN = P.MIN;
const T0 = new Date(2027, 0, 4, 10, 0).getTime();
const ses = (ini, minutos, m = '') => ({ id: P.identificador(ini), t: [[ini, ini + minutos * MIN]], m, o: 'sitio' });

test('el tiempo sale de la hora: una pestaña frenada no lo atrasa', () => {
  const e = P.empezar(P.nuevoEstado(A, 'estudio'), T0);
  assert.equal(P.restante(e, T0 + 7000), 25 * MIN - 7000);
  assert.equal(P.reloj(P.restante(e, T0), false), '25:00');
  assert.equal(P.reloj(P.restante(e, T0 + 24 * MIN + 59500), false), '00:01');
});

test('pausar conserva lo hecho y no cuenta la pausa', () => {
  let e = P.empezar(P.nuevoEstado(A, 'estudio'), T0);
  e = P.pausar(e, T0 + 10 * MIN);
  e = P.empezar(e, T0 + 40 * MIN);
  assert.equal(P.restante(e, T0 + 45 * MIN), 10 * MIN);
  assert.equal(P.estudiado(e, T0 + 45 * MIN), 15 * MIN);
  const s = P.sesionDe(e, T0 + 45 * MIN);
  assert.equal(s.t.length, 2);
  assert.equal(P.segundos(s), 15 * 60);
});

test('si la página estuvo cerrada, se acredita hasta la hora prevista', () => {
  let e = P.empezar(P.nuevoEstado(A, 'estudio'), T0);
  e = P.vencer(e, T0 + 5 * 60 * MIN);
  assert.equal(e.modo, 'aviso');
  assert.equal(e.vence, T0 + 25 * MIN);
  assert.equal(P.segundos(P.sesionDe(e, T0 + 5 * 60 * MIN)), 25 * 60);
});

test('+5 minutos y seguir de largo suman a la misma sesión', () => {
  let e = P.vencer(P.empezar(P.nuevoEstado(A, 'estudio'), T0), T0 + 25 * MIN);
  e = P.sumar(e, T0 + 26 * MIN, 5);
  assert.equal(P.restante(e, T0 + 28 * MIN), 3 * MIN);
  e = P.vencer(e, T0 + 31 * MIN);
  e = P.seguirDeLargo(e, T0 + 31 * MIN);
  assert.equal(e.sube, true);
  assert.equal(P.segundos(P.sesionDe(e, T0 + 41 * MIN)), 40 * 60);
});

test('descanso largo después de cuatro bloques completos; los abandonados no cuentan', () => {
  let e = P.nuevoEstado(A, 'estudio'), t = T0;
  const fases = [];
  for (let i = 0; i < 4; i++) {
    e = P.vencer(P.empezar(e, t), t += 25 * MIN);
    e = P.siguiente(e, t, A).estado; fases.push(e.fase);
    e = P.vencer(P.empezar(e, t), t += e.dur);
    e = P.siguiente(e, t, A).estado;
  }
  assert.deepEqual(fases, ['corto', 'corto', 'corto', 'largo']);
  assert.equal(e.ciclo, 0);
  e = P.siguiente(P.empezar(e, t), t + 3 * MIN, A);
  assert.equal(e.estado.ciclo, 0);
  assert.equal(P.segundos(e.sesion), 180);
});

test('menos de un minuto no se registra', () => {
  const e = P.empezar(P.nuevoEstado(A, 'estudio'), T0);
  assert.equal(P.sesionDe(e, T0 + 59000), null);
});

test('reparto por día y hora locales, también al cruzar la medianoche', () => {
  const s = [ses(new Date(2027, 0, 2, 23, 30).getTime(), 60)];
  const r = {};
  P.repartir(s, (iso, h, ms) => { r[iso + ' ' + h] = ms / MIN; });
  assert.deepEqual(r, { '2027-01-02 23': 30, '2027-01-03 0': 30 });
  assert.equal(P.dia(new Date(2027, 0, 2, 22, 31).getTime()), '2027-01-02');
});

test('racha: hoy pendiente no la corta; un día vacío sí', () => {
  const d = (n) => new Date(2027, 0, n, 9).getTime();
  const ahora = new Date(2027, 0, 8, 8).getTime();
  const r = P.resumen([ses(d(3), 30), ses(d(5), 30), ses(d(6), 30), ses(d(7), 50)], ahora);
  assert.equal(r.racha, 3);
  assert.equal(r.mejorRacha, 3);
  assert.equal(r.hoy, 0);
  assert.equal(r.lunes, '2027-01-04');
  assert.equal(r.semana, 110 * MIN);
  assert.equal(r.semanaAnterior, 30 * MIN);
  assert.equal(r.mejorDia, '2027-01-07');
});

test('CSV: ida y vuelta con punto y coma, comillas y fórmulas', () => {
  const s = [ses(T0, 25, 'Física; "II"'), { ...ses(T0 + DIA(1), 40, '=1+1'), x: 'Serie 4\nEj. 2' }];
  const r = P.deCSV(P.aCSV(s), T0 + DIA(2));
  assert.equal(r.descartadas, 0);
  assert.deepEqual(r.sesiones.map((x) => [x.t, x.m]), s.map((x) => [x.t, x.m]));
  assert.ok(P.aCSV(s).includes("'=1+1"));
});
function DIA(n) { return n * P.DIA; }

test('CSV de la primera versión (cinco columnas, hora con «p. m.»)', () => {
  const t = '\uFEFFFecha;Hora;Duracion_segundos;duracion_horas;Materia\n2/1/2027;10:31 p.\u00a0m.;3600;1,00;Sin materia\n31/2/2027;10:00;60;0,02;X\nbasura';
  const r = P.deCSV(t, T0);
  assert.equal(r.sesiones.length, 1);
  assert.equal(r.descartadas, 2);
  assert.equal(P.fin(r.sesiones[0]), new Date(2027, 0, 2, 22, 31).getTime());
  assert.equal(r.sesiones[0].m, '');
});

test('ajustes: valores fuera de rango o ajenos se corrigen', () => {
  const a = P.normalizarAjustes({ estudio: 9999, corto: 'x', sonidoEstudio: 'nada', color: 'negro', telInicio: 'https://otro.sitio/x', volumen: -3 });
  assert.equal(a.estudio, 180); assert.equal(a.corto, 5); assert.equal(a.sonidoEstudio, 'campana');
  assert.equal(a.color, 'licopeno'); assert.equal(a.telInicio, ''); assert.equal(a.volumen, 0);
  assert.ok(P.RE_TELEFONO.test('https://trigger.macrodroid.com/00000000-0000-0000/inicio'));
  assert.ok(!P.RE_TELEFONO.test('https://trigger.macrodroid.com.otro.net/00000000-0000/inicio'));
});

test('registro: no duplica y tolera datos dañados', () => {
  const s = ses(T0, 25, 'Química');
  assert.equal(P.agregarSesiones([s]), 1);
  assert.equal(P.agregarSesiones([{ ...s, id: 'otro' }]), 0);
  P.guardar('sesiones', [s, null, { t: 'x' }, { t: [[5, 1]] }]);
  assert.equal(P.leerSesiones().length, 1);
});

test('licopeno: 40 carbonos, 13 dobles enlaces', () => {
  const d = P.licopeno(40).d;
  assert.equal((d.match(/V/g) || []).length + 32, 40);
  assert.equal((d.match(/M/g) || []).length, 1 + 8 + 13);
});

test('importar: una fila repetida en el mismo archivo entra una sola vez', () => {
  const r = P.deCSV('Fecha;Hora;Duracion_segundos;duracion_horas;Materia\n1/1/2027;22:05;3600;1,00;Química\n1/1/2027;22:05;3600;1,00;Química\n', T0);
  assert.equal(r.sesiones.length, 2);
  assert.equal(P.agregarSesiones(r.sesiones), 1);
});

test('ninguna dirección personal de MacroDroid en el repositorio', async () => {
  const { execSync } = await import('node:child_process');
  const { readFileSync } = await import('node:fs');
  const malas = execSync('git ls-files "assets/js/*.js" "assets/docs/series-resueltas/*.html" "pages/*.html" docs data', { encoding: 'utf8' })
    .split('\n').filter((f) => /\.(js|html|md|json)$/.test(f))
    .filter((f) => /trigger\.macrodroid\.com\/[0-9a-f-]{20,}/i.test(readFileSync(f, 'utf8')));
  assert.deepEqual(malas, []);
});
