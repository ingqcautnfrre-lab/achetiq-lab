/* AChETIQ — Marcapasos del temporizador (pomodoro-latido.js). Trabajador web: a diferencia de los de una pestaña
   oculta, sus intervalos no se frenan, y el aviso suena a tiempo aunque se esté leyendo en otra parte. */
setInterval(function () { postMessage(0); }, 250);
