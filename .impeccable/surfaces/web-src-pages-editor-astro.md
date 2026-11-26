---
version: 1
slug: "web-src-pages-editor-astro"
primary_target: "web/src/pages/editor.astro"
related_targets: ["web/src/layouts/Base.astro","web/src/components/Encabezado.astro"]
---

# Editor de Junior

Modo: Operate. Estudiantes que ya programan escriben un programa Junior, lo ejecutan con el intérprete real y entienden la salida o el error y su posición. La docente lo ve en una demostración en vivo.

Restricciones: ejecución real vía POST /api/ejecutar; sin internet (fuentes y librerías empaquetadas); WCAG 2.1 AA; ejemplos de nivel fundamentos validados por EjemplosDelSitioTest.

Pendiente fuera de esta superficie: importar/exportar .jr y "Probar código" (semana 2).

## Direction contract

THESIS: El editor es una herramienta de trabajo antes que una vitrina: código a la izquierda, consola a la derecha, una sola acción primaria. Rechaza el "playground" oscuro de neón que este tipo de herramienta suele traer por defecto.

OWN-WORLD: Gris claro #F4F3F6, tinta #1F1D24, onda malva→rosa (#A99FAC→#B9A1B8, #E6D3DC) detrás del encabezado, paneles blancos con borde de 1 px #DCD8E2 y radio 14 px, ciruela #5B3A6E para la acción primaria y el foco. Noto Sans / Noto Sans Mono. Resaltado: palabras ciruela, tipos pizarra, categorías rosa, delimitadores & ~ ^ en negrita.

STORY: El visitante ve el ejemplo Fibonacci listo, presiona Ejecutar (o Cmd/Ctrl+Enter), lee la salida real; si falla, la tarjeta dice tipo, línea y columna, el código queda subrayado y "Ir a la línea" lo lleva ahí.

FIRST VIEWPORT: Encabezado de 64 px con la onda; título "Editor" y barra de acciones en una fila; debajo, rejilla 1.15fr/1fr de paneles a toda la altura restante: Programa (CodeMirror) y Consola (LED, estado, salida, pie con duración). Ejecutar en ciruela arriba a la derecha de la fila del título.

FORM: Herramienta de dos paneles (lista propia, posición 1); movimiento firma "la señal": LED que pulsa mientras corre y se asienta en verde o rojo. seed: none (pinned) "Aquí está el video que hicimos y queremos Astro + Tailwind" (mundo: el video del equipo) y "Todo está bien, pero es más enfocado a estudiantes que buscan aprender un lenguaje de programación más" (aprobación del diseño del editor en docs/superpowers/specs/2026-11-25-frontend-editor-design.md)

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
