# Rediseño «Cromatografía»: auditoría, referencias y registro de cambios

Diciembre de 2026. Rama `rediseno/cromatografia`, abierta desde `main` en `cc7ba5b`.

## 1. Idea rectora

La cromatografía separa una mezcla en bandas de color. El sitio anterior tenía contenido abundante y casi un solo tono; el rediseño separa ese contenido en cuatro pigmentos con significado estable:

| Pigmento | Dónde aparece |
|---|---|
| Cobalto (color de marca) | Sobre Nosotros, Cursos y Conferencias, Recursos, Apuntes |
| Mauveína | Eventos, índice de gabinetes, Series Resueltas |
| Ámbar | Prensa y Difusión, Simulaciones |
| Viridian | Solidario, Seguimiento de Carrera, Contacto |

El pigmento no es decorativo: quien pasa del Inicio a un gabinete encuentra el mismo color en el panel, la cabecera, los enlaces y la llamada final. La interacción común es el «frente de solvente»: al señalar un botón o una ficha, el color asciende desde abajo.

## 2. Límites fijados por la dirección del proyecto

1. **El hero del Inicio (carrusel de fotos) no se toca** (28/12/2026). El HTML y `hero-carrousel.js` son idénticos a los de `cc7ba5b`. Única excepción, pedida ese mismo día: la fotografía de 2018 se reemplazó por la del equipo con el afiche (§6), con un ajuste de encuadre propio en `headers.css`; el resto de las fotos, el orden, los tiempos y los textos siguen igual. Como los estilos globales sí cambiaron, `headers.css` («HERO CONGELADO») fija dentro de `.hero` la tipografía, los tamaños, el radio y los botones originales. Por eso se conserva Fraunces, que hoy sólo se usa ahí.
2. **La tira de «Congresos y Actividades» se desplaza sola, y al pulsar una foto se detiene y la amplía** (28/12/2026). Una primera versión la había pasado a avance manual; se revirtió (§5.4).
3. Sólo modo claro. Trabajo en rama, sin pull request.

## 3. Auditoría de la versión anterior

### General
- **Fondo y ritmo.** Todas las secciones iban sobre el mismo gris azulado (`#F2F4F8`), separadas por filetes finos y con igual aire. Nada indicaba dónde empezaba otra cosa.
- **Color.** Fuera del hero, el color se reducía a enlaces e iconos.
- **Tipografía.** Serif de alto contraste para títulos, sans neutra para texto y monoespaciada para rótulos en mayúsculas: una combinación muy repetida en plantillas recientes, y una de las causas de la impresión de diseño genérico.
- **Fotografía.** La asociación tiene archivo propio desde 2009, pero debajo del hero sólo aparecía en miniaturas de 280 × 230 px.
- **Interacción.** Un único gesto (aclarar y elevar) para todo.

### Página por página
| Página | Hallazgo |
|---|---|
| Inicio, Quiénes somos | Texto y una foto en dos columnas iguales; los hitos de la asociación no aparecían |
| Inicio, Gabinetes | Cuatro filas con icono genérico; no se veía a nadie trabajando |
| Inicio, Congresos | Tira continua de fotos chicas, imposibles de detener o ampliar |
| Inicio, Recursos | Lista de enlaces de texto; no se intuía qué es cada herramienta |
| Inicio, llamada final | Texto centrado sobre el mismo gris |
| Sobre Nosotros | Cabecera sólo de texto; galería como lista de enlaces sin imágenes; directiva sin jerarquía |
| Gabinetes (índice y detalle) | Páginas casi idénticas entre sí, sin imagen |
| Recursos | Mismo problema que en el Inicio |
| Apuntes | Buenas portadas, pero el año sólo se distinguía leyendo |
| Seguimiento | Herramienta sólida; la cabecera no la presentaba |
| Series y Simulaciones | Una única tarjeta de un cuarto de ancho en una página vacía |
| Contacto | Canales en tarjetas grises equivalentes |
| Navegación y pie | Correctos, sin rasgo propio |

## 4. Referencias

Se tomaron ideas y patrones, no código, imágenes ni marcas.

| Referencia | Qué inspiró |
|---|---|
| [Numiko, «Best university websites 2026»](https://numiko.com/insights/best-university-websites-2026) | Panorama del sector: color pleno, tipografía con peso y fotografía propia |
| [University of Hull](https://www.hull.ac.uk/) | Bandas de color a todo el ancho como estructura de la página |
| [SOAS](https://www.soas.ac.uk/) | Panel de color superpuesto a la fotografía (collage de Quiénes somos) |
| [Paul Scherrer Institut](https://www.psi.ch/en) y [la nota sobre su rediseño](https://www.psi.ch/en/news/psi-stories/das-psi-im-neuen-design) | Pigmento pleno en la cabecera, con la foto que desborda el límite de la banda |
| [Royal Society of Chemistry, nueva marca](https://rsc.org/news-events/features/2019/apr/new-brand-launch) | Una paleta amplia puede ser institucional si cada color tiene función |
| [Babraham Institute](https://www.babraham.ac.uk/news/2022/05/welcome-our-new-look) | Un color por área de trabajo |
| [Eye, cromatografía de colorantes](https://eyemagazine.com/feature/article/food-dye-chromatography) y [Chromacode](https://brendandawes.com/chromacode/) | El motivo de las bandas y el frente que asciende |
| [Yale Chemistry](https://yalesites.yale.edu/announcements/yale-chemistry-department-spotlight) | Fotografía de actividad real por encima del banco de imágenes |
| [Bright Biotech](https://www.awwwards.com/sites/bright-biotech) | Fichas de distinto tamaño con una ilustración propia cada una |
| [Paneles expandibles](https://www.cssscript.com/responsive-expandable-cards-accordion-slider/) y [galería accesible](https://smashingmagazine.com/2021/10/build-expandable-accessible-gallery/) | Gabinetes del Inicio |
| [Carruseles accesibles](https://smashingmagazine.com/2023/02/guide-building-accessible-carousels/) y [WCAG 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide) | Botón de pausa y mandos de la tira de fotos |

## 5. Registro de cambios

### 5.1 Sistema (`tokens.css`, `portada.css`, `fichas.css`)
| Qué | Por qué | Referencia |
|---|---|---|
| Fondo de gris azulado a casi blanco (`#FBFCFE`) | El color tiene contraste contra qué apoyarse | Hull, PSI |
| Escalas de viridian y ámbar; tonos extremos de mauveína | Los cuatro pigmentos necesitan fondo, medio y profundo | RSC, Babraham |
| Títulos de Fraunces a **Archivo** expandida, 500 a 800 | Voz técnica, con peso a distancia; se aleja de la combinación genérica | Numiko |
| Botones con frente ascendente | Gesto propio en lugar de aclarar y elevar | Cromatografía |
| Radios menores (4, 6 y 10 px) | Aspecto más preciso | PSI |

`docs/DESIGN.md` declaraba congeladas la paleta y las tipografías. Este rediseño, pedido expresamente, amplía la paleta sin quitar los colores de marca y cambia la familia de títulos.

### 5.2 Navegación y pie
- Nombre de la asociación en Archivo; menú con el pigmento de cada gabinete.
- Bajo la barra, una banda de cuatro pigmentos avanza con la lectura. Es sólo CSS y no aparece si el navegador no la admite o si se pidió movimiento reducido.
- El pie abre con la misma banda.

### 5.3 Inicio
- **Hero:** sin cambios, salvo la fotografía de 2018 (§2).
- **Quiénes somos:** collage de dos fotos con panel mauveína y línea de cuatro hitos (2003, 2009, 2014, 2024). *SOAS.*
- **Gabinetes:** cuatro paneles fotográficos teñidos con su pigmento; al señalarlos se ensanchan y recuperan el color real. En celular se apilan con texto visible. *Paneles expandibles.*
- **Congresos:** banda cobalto con trece fotos grandes, seis de 2026 (§5.4). La del escenario es la que eligió la dirección del proyecto (28/12/2026), y «Presentación oral» nombra a las expositoras.
- **Recursos:** fichas de distinto tamaño, cada una con un dibujo de lo que contiene: portadas reales de apuntes, construcción de McCabe-Thiele (α = 2,6; R = 1,9), el plan de estudios como cuadrícula de materias y una ecuación de velocidad. *Bright Biotech.*
- **Llamada final:** fotografía a todo el ancho.

### 5.4 Tira de fotografías (`assets/js/cinta.js`, `assets/css/cinta.css`)
Está en el Inicio y en las cuatro páginas de gabinete, cada una con su pigmento.

- Se desplaza sola y en ciclo, a unos 60 px/s, la velocidad anterior.
- Al pulsar una foto, la tira se detiene y la imagen crece desde su lugar. Se cierra con la cruz, con Escape o tocando fuera, y la tira retoma. Dentro se pasa de una foto a otra con flechas, teclado o deslizando el dedo.
- El signo «+» de cada foto anuncia que se amplía.
- También se puede arrastrar; la marcha espera a que termine el gesto.
- Botón de pausa y flechas. La versión anterior no se podía detener, lo que incumple WCAG 2.2.2.
- Se detiene fuera de pantalla y mientras el foco del teclado está en una foto. Con movimiento reducido no marcha sola.

### 5.5 Sobre Nosotros
- Cabecera con fotografía que desborda la banda.
- Línea de tiempo con los pigmentos en los años; en celular, años más chicos y texto separado del nodo.
- Misión y Visión en paneles plenos; valores con filete de color; directiva con iniciales sobre pigmento.
- **Galería:** agrupada por año; las 17 carpetas llevan portada con una foto propia. Se suman **XXIX CoNEIQ Salta** y **IV JoREIQ NEA**, y los congresos de 2024 y 2025 se nombran igual: **XXVII CoNEIQ Chaco** y **XXVIII CoNEIQ Misiones**.

### 5.6 Gabinetes
- Índice: franjas alternadas de foto y texto, una por gabinete.
- Detalle: cabecera con fotografía, tira «En imágenes» que se desplaza sola (§5.4; diez fotos en Cursos y Conferencias, nueve en Eventos, siete en Prensa y Difusión, ocho en Solidario), panel de actividades y llamada final en el pigmento correspondiente.

### 5.7 Recursos
- Índice con las mismas fichas que el Inicio.
- Apuntes: una franja de color por año.
- Series y Simulaciones: mientras haya una sola materia, la tarjeta es una ficha apaisada con el contenido a la vista; con la segunda vuelve sola a la grilla.
- Seguimiento: cabecera, pestañas y botón principal en viridian. La lógica de la herramienta no se tocó.

### 5.8 Contacto
- Canales en viridian con relleno ascendente; mapa más bajo y ancho.

## 6. Fotografías

Provienen de las carpetas públicas de la galería de la asociación. Se eligieron por mostrar actividad o lugar, sin primeros planos incómodos ni material privado. Sólo se recortaron, redimensionaron y comprimieron a WebP.

| Archivo | Origen (carpeta de la galería) |
|---|---|
| `salta-escenario` | Foto entregada por la dirección del proyecto; portada de XXIX CoNEIQ Salta |
| `salta-hall`, `salta-dique` | XXIX CoNEIQ Salta, 2026 |
| `joreiq-credenciales` | IV JoREIQ NEA, `IMG-20261104-WA0003.jpg`; portada de la carpeta, elegida por la dirección |
| `joreiq-silos`, `joreiq-planta`, `joreiq-charla`, `joreiq-cv` | IV JoREIQ NEA, 2026 |
| `coneiq-agitador`, `coneiq-laboratorio`, `coneiq-perro*` | CoNEIQ 2024, Académico, día 5 |
| `cumple-2023` | Cuadro de un video de Cumpleaños 2023: la carpeta no tiene fotos (848 × 480) |
| `recepcion-2019` | Recepción 2019 |
| `hero/2018` y `actividades-afiche` (también cabecera de Gabinetes) | Archivo enviado por la dirección el 28/12/2026 (2576 × 1449), en reemplazo de `IMG_0879.PNG` de Actividades 2018, que era una captura de 1242 px de ancho. Parece una ampliación por software de esa misma captura, no el original de cámara: en el afiche, «H₃C… K⁺» se lee «H₂C… H» |
| `actividades-bandera`, `-stand`, `-kits` | Actividades 2018: `c1abd801-7012-45a6-9b21-f5289c11ba92.jpg`, `IMG_4367.JPG` e `IMG_0366.JPG`. `-stand` estaba espejada y se dio vuelta para que el afiche se lea |
| `joreiq-auditorio`, `joreiq-practica` | JoREIQ 2018 |
| `preconeiq-laboratorio`, `-visita`, `-entrevista` | PreCoNEIQ 2018 |
| `comision-reunion`, `comision-trabajo` | Comisión Organizadora 2018 (la segunda, de 2017) |
| `recreativo-laguna` | Recreativo 2018 |
| `cumple-torta` | Cumpleaños 2015 |
| `solidario-festejo` | Gabinete Solidario 2015 |
| `solidario-puertas`, `gabinete-solidario-2015` | Gabinete Solidario 2014, «Pintando escuelita». La segunda ya estaba en el sitio con el año 2015; el original es del 22/11/2014 y está en la carpeta 2014, de modo que se corrigió el epígrafe (el nombre del archivo no). Archivo de Drive: `DSCN7134.JPG` |
| `solidario-fachada` | La misma `DSCN7134.JPG` de 2014, tomada del original (4000 × 3000) para la tira de Solidario |
| `escuela-grupo`, `escuela-estudiantes`, `escuela-microscopios` | IV JoREIQ NEA 2026, carpeta «Viernes»: `IMG-20261106-WA0056`, `-WA0050` y `-WA0119`. Escuela apadrinada EEP N.° 1026, Fontana |
| `refugio-ropa`, `refugio-perros`, `refugio-mate` | CD & CRC 2025, Gabinetes, Solidario: `IMG-20261230-WA0100`, `-WA0102` y `-WA0094`. Refugio Huellitas del Corazón, Colonia Benítez; la carpeta indica el 30/11/2025 |
| `elecciones`, `elecciones-bandera` | Elecciones 2014 |

Fotos con niñas y niños: sólo se usa `escuela-grupo`, un plano general de la escuela apadrinada, con autorización de la escuela para difusión según la asociación. No se publican primeros planos, nombres ni dibujos firmados. El refugio de la actividad solidaria de 2024 es Huellitas del Corazón.

Las demás ya estaban en el repositorio. La foto de Cursos y Conferencias es de una charla de las JoREIQ. Conviene que la asociación confirme que las personas retratadas están de acuerdo con aparecer en estos lugares más visibles.

## 7. Contraste

Relación calculada con la fórmula de WCAG 2.x sobre los valores hexadecimales. El mínimo para texto normal (AA) es 4,5:1. Los 46 pares revisados lo superan; el menor es 5,19:1.

| Texto | Fondo | Relación |
|---|---|---|
| Tinta | Página | 17,47 |
| Texto secundario | Página | 8,80 |
| Texto terciario | Página | 6,23 |
| Blanco | Cobalto 700 | 8,76 |
| Blanco | Mauveína 700 | 8,56 |
| Blanco | Viridian 700 | 7,36 |
| Tinta | Ámbar 400 | 9,15 |
| Cobalto 700 | Cobalto 50 | 7,93 |
| Mauveína 700 | Mauveína 50 | 7,78 |
| Viridian 700 | Viridian 50 | 6,67 |
| Ámbar 700 | Ámbar 50 | 6,91 |
| Viridian 600 | Página | 5,19 |

En las tiras, blanco y tono 100 sobre el tono 900 de cada pigmento: ver `portada.css` §1.

El texto sobre fotografías se apoya en un degradado oscuro; se revisó a la vista, no por cálculo.

## 8. Rendimiento

- Sin bibliotecas ni dependencias nuevas; el sitio sigue siendo estático y conserva su política de seguridad de contenido.
- Hoja de estilos: de 114 a 132 KB (de 18,6 a 22,6 KB comprimida).
- Archivo: 29 KB, recortada al alfabeto necesario. Se eliminó Fraunces itálica.
- Fotos nuevas en dos tamaños, entre 11 y 280 KB, con carga diferida. `cinta.css` (unos 7 KB) sólo se descarga donde hay tira.
- No se midió con Lighthouse ni en una red móvil real.

## 9. Comparador «Antes | Después»

Durante la revisión hubo un botón flotante que alternaba con una copia navegable del sitio anterior. Se retiró el 28/12/2026, al aprobarse el diseño, junto con esa copia y su script. La versión anterior queda en el historial de git (`cc7ba5b`).

## 10. Licencias

Archivo se distribuye bajo SIL Open Font License 1.1 (`assets/fonts/LICENSE-Archivo-OFL.txt`; [ficha](https://fontsource.org/fonts/archivo/about)). El motivo del cromatograma y las ilustraciones de las fichas son propios.

## 11. Pendientes

- `data/historia.json`, hito 2026: dice que AChETIQ «se prepara» para las IV JoREIQ. Es contenido y no se modificó.
- LinkedIn sigue como «Próximamente» en Contacto.
- Probar en teléfonos reales; la revisión se hizo en un navegador de escritorio con ancho de celular.
