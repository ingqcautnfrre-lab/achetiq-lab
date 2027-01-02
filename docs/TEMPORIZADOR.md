# Temporizador Pomodoro

Aporte de **Marcos A. Allasia**, 2 de enero de 2027: suyas son la idea y la primera versión. Esta es su adaptación al sitio y a las
guías de series resueltas. El crédito está junto al reloj, en el manual, en el panel de las guías y en los agradecimientos.

| Archivo | Qué hace |
|---|---|
| `pages/recursos/temporizador.html` | La página: reloj, registro, estadísticas, ajustes y manual de uso |
| `assets/js/pomodoro.js` | El núcleo: tiempo, registro, CSV, sonidos y molécula. Sin dependencias |
| `assets/js/pomodoro-latido.js` | Trabajador que marca el paso con la pestaña oculta |
| `assets/js/temporizador.js` · `assets/css/temporizador.css` | La interfaz de la página |
| `assets/js/temporizador-pildora.js` · `assets/css/temporizador-pildora.css` | El reloj al pie de las demás páginas |
| `assets/img/temporizador/` | Figuras del manual, en versión de escritorio y de teléfono |
| `scripts/test-temporizador.mjs` | Pruebas del núcleo: `npm run test:temporizador` |

## 1. Cómo funciona

- **La hora manda.** El tiempo sale de comparar horas, no de contar segundos. Si el navegador frena la pestaña, se recarga la página o
  se cierra el sitio, al volver marca lo que corresponde. Un bloque que venció con todo cerrado se acredita hasta su hora de fin.
- **Un solo reloj.** La página, la píldora y las guías abiertas desde el sitio comparten estado y registro por `localStorage`. Suena una
  sola pestaña, la última usada; si se cerró, avisa otra a los tres segundos.
- **El cronómetro no supone.** Si siguió corriendo más de diez minutos sin ninguna pestaña abierta, pregunta si ese tiempo fue de estudio.
- **La píldora se pide solo si hace falta.** `footer.js` mira si hay un bloque empezado; si no, no se descarga nada.

## 2. Datos

En el navegador, sin servidor: `achetiq-pomodoro-estado`, `-ajustes`, `-sesiones`, `-materias`, y en IndexedDB (`achetiq-pomodoro`) el audio y
la imagen propios. Una sesión es `{ id, t: [[inicio, fin], …], m: materia, x: tema, o: origen }`, con horas en milisegundos; los tramos excluyen
las pausas. Un dato ilegible se aparta con el sufijo `-ilegible` y el temporizador sigue.

El CSV usa `;` y coma decimal, con las cinco columnas de la primera versión y dos más (`Tema`, `Tramos`). Se importa cualquiera de los dos
formatos; lo repetido no se duplica.

## 3. Diseño

El rojo es un pigmento nuevo, **licopeno** (`tokens.css`, `.pigmento--licopeno`): el carotenoide que colorea el tomate, *pomodoro* en italiano. Su
molécula, C₄₀H₅₆ (ChEBI 15948), es la barra de avance; `P.licopeno()` la dibuja con sus 32 carbonos de cadena, ocho metilos y trece dobles
enlaces. En el descanso la banda cambia de pigmento. Los cinco colores elegibles son pigmentos del sitio, con contraste comprobado.

## 4. Aviso al teléfono y política de seguridad

Con MacroDroid, el temporizador puede hacer sonar un Android: al terminar un bloque abre la dirección que cargó cada persona en sus ajustes.
`scripts/build-csp.mjs` permite `connect-src https://trigger.macrodroid.com` **solo en la página del temporizador**, y el núcleo no admite otro
destino. La píldora no hace ese pedido (`telefono: false`); las guías, que no llevan esa
política, sí.

Esas direcciones son personales: quien tiene una puede activar el teléfono de su dueño. **No se escribe ninguna en el repositorio**; la prueba
`ninguna dirección personal de MacroDroid en el repositorio` lo controla.

## 5. Las guías de series resueltas

El repositorio de las guías lleva, en `.claude/motor/guia/templates/`, una copia exacta de `assets/js/pomodoro.js` y la interfaz del reloj (`reloj.js`),
que se incrustan en cada guía. Al cambiar el núcleo: copiarlo allí, `repintar` cada materia y publicar con `--solo-diseno` (docs/SERIES_RESUELTAS.md §2).
En una guía descargada funciona sin conexión, con su registro aparte.

## 6. Al modificar

1. `npm run test:temporizador` y `npm run build`.
2. Si cambia la interfaz, rehacer las figuras del manual y revisar su texto: nombra los botones tal como se ven.
3. Mirar la página a 1280 y a 390 px, con un bloque en marcha, terminado y en descanso.
