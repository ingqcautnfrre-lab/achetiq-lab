# Diseños por fechas

Todo se decide en la tabla `FECHAS`, al comienzo de `assets/js/fechas-especiales.js`.
Fuera de esas fechas, el sitio no descarga ni muestra nada adicional.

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

En las direcciones de prueba (la lista `SITIOS_DE_PRUEBA` de `fechas-especiales.js`)
hay un selector siempre a la vista, abajo a la derecha, con todas las fechas, «Hoy» y
«Sin adornos». En el sitio oficial, o en cualquier dirección que no esté en esa lista,
un visitante no lo ve.

## Agregar una celebración

1. Una fila en `FECHAS`, con un `id` nuevo.
2. Una entrada en `scripts/fechas-arte.mjs` y `node scripts/fechas-arte.mjs`, que genera en `assets/img/fechas/`: la guirnalda larga y la corta, la escena del Inicio y el dibujo del encabezado de las secciones.
3. Un bloque de colores en `assets/css/fechas-especiales.css`, sección 1.

## Criterio de diseño

- En el Inicio, una guirnalda sobre el carrusel y una franja con el saludo y la escena. El carrusel no se modifica.
- En las secciones, la guirnalda y el cromatograma del encabezado convertido en el motivo de la fecha.
- En las páginas de estudio, sólo la guirnalda corta.
- El dibujo habla solo: sin líneas que expliquen con qué está hecho.
- Sin personajes ni marcas conocidos. Todos los dibujos son propios.
- Con «reducir movimiento» activado en el dispositivo, los dibujos quedan quietos.
