# Diseños por fechas

Todo se decide en la tabla `FECHAS`, al comienzo de `assets/js/fechas-especiales.js`.
Fuera de esas fechas, el sitio no descarga ni muestra nada adicional.

## Fechas actuales

| Celebración | `id` | Días | Escena del Inicio |
| --- | --- | --- | --- |
| Año Nuevo | `anio-nuevo` | 1 al 10 de enero | Fuegos sobre el puente General Belgrano, bajo el cielo real de esa noche |
| Pascuas | `pascuas` | Domingo de Ramos al lunes de Pascua | Una pysanka gigante con guardas de ingeniería química: red de NaCl, orbitales d, McCabe-Thiele y grafeno |
| 25 de Mayo | `mayo` | 19 al 25 de mayo | El Cabildo de 1810, con sus once arcos por planta, cuando se corre la nube |
| 9 de Julio | `julio` | 3 al 9 de julio | El portal de la Casa de Tucumán: columnas salomónicas y la puerta que se abre |
| Halloween | `halloween` | 24 al 31 de octubre | La sombra de un balón de tres bocas, que tiene vida propia |
| Navidad | `navidad` | 8 al 31 de diciembre | Noche de verano a la orilla del Paraná |

En las fechas patrias no se usa la bandera como dibujo: aparecen sólo la escarapela y las cintas celestes y blancas. El Cabildo sigue la acuarela de C. E. Pellegrini (1829); no lleva paraguas porque son un agregado posterior.

## Cambiar una fecha o un saludo

1. Abrir `assets/js/fechas-especiales.js` y buscar `var FECHAS`.
2. Editar `desde` y `hasta` (`MM-DD`, ambos días incluidos). Para fechas móviles: `pascua-7`, `pascua+1`.
3. Editar `titulo` y `texto`. `{anio}` es el año en curso; `{edad}`, los años que cumple la asociación.
4. Ejecutar `npm run test:fechas`: comprueba, entre otras cosas, que dos celebraciones no se superpongan entre 2026 y 2075.

La hora es siempre la de Argentina. El 24 de marzo y el 2 de abril no llevan adornos aunque caigan dentro de una celebración (`SIN_ADORNOS`).

## Ver un diseño antes de su fecha

Agregar a cualquier dirección del sitio:

- `?fecha=navidad`, `?fecha=anio-nuevo`, etc. (el `id` de la tabla);
- `?fecha=2027-12-25`, un día cualquiera;
- `?fecha=ninguna`, el sitio sin adornos;
- `?fecha=hoy`, para volver a la fecha real.

La vista previa se conserva al navegar, sólo en esa pestaña.

En el repositorio de prueba hay un selector siempre a la vista, abajo a la derecha, con
todas las fechas, «Hoy» y «Sin adornos». Cambia el adorno en el lugar, sin recargar, y
funciona también al abrir la página desde un archivo. Lo gobierna `SELECTOR_DE_PRUEBA`, en
`fechas-especiales.js`: **en el repositorio oficial va en `false`**. Como segundo resguardo,
en `achetiq.github.io`, y en toda página cuya dirección canónica sea ésa, un visitante no lo
ve aunque quede en `true`.

## Agregar una celebración

1. Una fila en `FECHAS`, con un `id` nuevo.
2. Una función en `scripts/fechas-escenas.mjs` (o en `scripts/fechas-arte.mjs`, donde están Navidad y Año Nuevo) y su ejecución con `node`, que genera en `assets/img/fechas/`: la guirnalda larga y la corta, la escena del Inicio y el dibujo del encabezado de las secciones.
3. Un bloque de colores en `assets/css/fechas-especiales.css`, sección 1.

## Criterio de diseño

- En el Inicio, una guirnalda sobre el carrusel y una franja con el saludo y la escena. El carrusel no se modifica.
- En las secciones, la guirnalda y el cromatograma del encabezado convertido en el motivo de la fecha.
- En las páginas de estudio, sólo la guirnalda corta.
- El dibujo habla solo: sin líneas que expliquen con qué está hecho.
- Sin personajes ni marcas conocidos. Todos los dibujos son propios.
- El movimiento de la entrada ocurre una vez, al llegar el saludo a la pantalla, y después descansa. Está en `assets/js/fechas-movimiento.js` y en la sección 5 de `assets/css/fechas-especiales.css`.
- Con «reducir movimiento» activado en el dispositivo, los dibujos quedan quietos.

## El cielo de Año Nuevo

Las estrellas son las que se ven mirando al sur desde Corrientes y Resistencia el 1 de enero a
las 0:00: la Cruz del Sur recostada, Alfa y Beta del Centauro debajo y la Vía Láctea, en
proyección estereográfica y con el tamaño según la magnitud. Ese cielo es el mismo todos los años.
No hay luna porque nunca pasa por ese sector, bajo y al sur, y, en 2027, además, sale recién de madrugada.
