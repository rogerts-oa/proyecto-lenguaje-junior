# Diseño: estructura del sitio y editor (`feature/editor`)

Fecha: 2026-11-25 · Estado: aprobado por el equipo, con el ajuste de audiencia (estudiantes que aprenden un
lenguaje más) y ejemplos de nivel fundamentos (Fibonacci)

## Intención

Cubrir la parte de la **semana 1** de la rúbrica que corresponde al frontend: "Diseño de la estructura y
navegación del sitio web", "Implementación del editor y la consola" e "Integración inicial del frontend con
el intérprete". El usuario es un estudiante que domina los fundamentos de programación y busca aprender un
lenguaje más: escribe o pega un programa Junior (algoritmos que ya conoce, como Fibonacci), lo ejecuta con el
intérprete real y entiende de inmediato qué salió o qué falló y dónde. La docente verá esto en una
demostración en vivo. Producto y voz: ver `PRODUCT.md`.

## Objetivos

1. Proyecto Astro + Tailwind en `web/` con navegación Inicio · Tutorial · Editor, responsivo.
2. Logotipo de Junior (SVG) y sistema visual derivado del video del equipo.
3. Página `/editor`: editor con resaltado de Junior, **Ejecutar** (botón y Ctrl/Cmd+Enter), consola con la
   salida, errores con tipo, línea y columna también marcados en el editor, **Limpiar código**,
   **Limpiar consola** y **ejemplo inicial**.
4. Mensaje claro y accionable cuando la API no está corriendo.
5. Todo ejemplo publicado en el sitio se valida automáticamente contra el intérprete.

## No objetivos (en esta rama)

- Importar y exportar `.jr`, y el botón "Probar código" del tutorial: semana 2.
- Contenido de la landing (hero con el video) y lecciones del tutorial: ramas propias. Aquí esas páginas son
  provisionales, con texto honesto y un enlace al editor.
- Modo oscuro, autocompletado, guardar el código entre recargas, cuentas o nube.

## Anti-objetivos (fallaría aunque "funcione")

- Simular la ejecución en JavaScript o mostrar resultados predefinidos.
- Depender de internet: nada de CDNs ni Google Fonts; fuentes y librerías empaquetadas.
- Mostrar un error sin su tipo y su posición, o con jerga interna en lugar de una indicación clara.
- Que la identidad visual estorbe la tarea: el editor y la consola mandan.

## Restricciones

- API local `http://localhost:8080`, configurable con `PUBLIC_API_URL`. CORS ya admite `localhost:*`.
- Contrato `POST /api/ejecutar` documentado en el README (sin cambios en esta rama).
- Línea y columna del intérprete empiezan en 1; la columna cuenta caracteres (un tab = 1).
- Node 22 + npm. Meta de accesibilidad WCAG 2.1 AA.

## Enfoques considerados

| Enfoque | Ventaja | Costo | Decisión |
|---|---|---|---|
| **Astro + Tailwind**, editor como isla en TypeScript sin framework | Landing y tutorial estáticos y rápidos; lecciones en Markdown más adelante; el equipo ya usa Astro | Pasar código entre páginas (URL o `sessionStorage`) para "Probar código" | **Elegido por el equipo** |
| Vue + Vite (SPA) | Estado compartido trivial entre tutorial y editor | La landing carga el JS de toda la app; contenido del tutorial dentro de componentes | Descartado |
| React + Vite (SPA) | Igual que Vue | Sin ventaja para el equipo | Descartado |

Editor de código: **CodeMirror 6** (modular, ligero, API de diagnósticos para marcar errores). Monaco se
descartó por peso; un `<textarea>` no permite resaltado ni marcar la posición del error.

## Sistema visual (extiende la identidad del video)

El video ya fija el mundo: fondo gris muy claro, onda degradada malva → rosa en la parte superior, títulos en
sans negrita casi negros, tarjetas blancas con borde fino y esquinas redondeadas, código en "pastillas" grises.
Se preserva tal cual y se extiende al sitio.

- **Escena**: estudiantes en laptops y la demo en el proyector del aula → **tema claro**.
- **Color** (estrategia contenida, con trabajos reales): fondo `#F4F3F6`, tinta `#1F1D24`, texto secundario
  `#5E5A66`, bordes `#DCD8E2`, superficies blancas. Acción primaria en **ciruela** `#5B3A6E` (texto blanco,
  contraste AA). Estados: error `#B3261E`, éxito `#2E7D4F`. La onda del video vive en la franja del encabezado.
- **Tipografía**: Noto Sans (variable) para interfaz y títulos en negrita, Noto Sans Mono para código; ambas
  autoalojadas con Fontsource.
- **Forma**: bordes de 1 px en lugar de sombras, radio 10–12 px, una sola escala de espaciado.
- **Resaltado de Junior** (todos AA sobre blanco): palabras reservadas en ciruela; tipos (`pegel`, `meldung`,
  `schaltzustand`, `zeitpunkt`) en azul pizarra; categorías y eventos (`licht`, `sensor`, `bewegung`...) en
  rosa oscuro; delimitadores propios `&` `~` `^` en ciruela-rosa y negrita (son la firma del lenguaje);
  textos `#...#` en verde; números y horas en siena; comentarios en gris itálica. Se reconocen también los
  alias en mayúsculas que acepta la gramática (`HAUS`, `WERT`...). Valores verificados sobre blanco:
  `#6B3F8A` 7.8:1, `#2F5F7F` 6.9:1, `#8C3A62` 7.3:1, `#A3346F` 6.4:1, `#2E7D4F` 5.1:1, `#9A4A1C` 6.2:1,
  `#75707D` 4.8:1.

### Logotipo

Isotipo: silueta de una casa (techo a dos aguas) trazada en ciruela, con un **`&`** dentro: en Junior, `&`
abre y cierra bloques, así que la casa "contiene" el bloque del programa ("tu hogar en código"). Logotipo
completo: isotipo + "Junior" en Noto Sans negrita. Variantes: completo (encabezado) e isotipo (favicon).

### Movimiento firma: "la señal"

Tomado de la narrativa del video ("un sensor detecta movimiento y emite un pulso… que se transforma en el
cursor de un editor"). Al ejecutar, un indicador tipo LED en la cabecera de la consola pulsa en malva mientras
el intérprete trabaja y se asienta en verde (éxito) o rojo (error); las líneas de salida entran con un
escalonado breve (≤ 200 ms en total, ease-out). Con `prefers-reduced-motion`: sin animación, solo el cambio de
estado. Microinteracciones de botones: respuesta inmediata al presionar, foco visible siempre.

## Estructura del sitio

```
web/
  src/layouts/Base.astro       encabezado (logo + nav), <main>, pie con créditos
  src/pages/index.astro        Inicio (provisional)
  src/pages/tutorial/index.astro   Tutorial (provisional)
  src/pages/editor.astro       Editor
  src/editor/                  módulos TS de la isla del editor (lenguaje, cliente API, consola, errores)
  src/ejemplos/fibonacci.jr    ejemplo inicial (nivel fundamentos de programación)
```

Navegación: tres enlaces con la página actual marcada (`aria-current="page"`); en móvil, un menú desplegable
accesible por teclado. Pie: "Junior · Proyecto de Lenguajes y Autómatas II · Jorge Mateo Rangel Moreno y
Rogelio Orozco Avila".

## Página del editor

```
┌─────────────────────────────────────────────────────────────┐
│ [⌂&] Junior                      Inicio   Tutorial  [Editor]│ ← franja con la onda
├─────────────────────────────────────────────────────────────┤
│ [▶ Ejecutar  ⌘↵]  [Ejemplo inicial]   Limpiar: [código][consola]
├──────────────────────────────┬──────────────────────────────┤
│  1 haus #Fibonacci# &         │ ● Consola                    │
│  2   wert pegel a = 0;        │ Programa Junior: #Fibonacci# │
│  3   melden 1 / 0;            │ Notificación: 0.0            │
│      ~~~~~ (subrayado rojo)   │ ┌ Error semántico · L3, C10 ┐│
│                               │ │ división entre cero       ││
│                               │ │ [Ir a la línea 3]         ││
│                               │ └───────────────────────────┘│
│                               │ Terminó en 95 ms             │
└──────────────────────────────┴──────────────────────────────┘
Móvil: barra de acciones arriba, editor (≥ 50 % de alto) y consola debajo.
```

Comportamiento:

- **Ejecutar**: envía el contenido completo; mientras corre, el botón queda deshabilitado con "Ejecutando…"
  (`aria-busy`). Cada ejecución reemplaza la consola anterior.
- **Consola**: región `aria-live="polite"`; muestra las líneas del intérprete tal cual (sin reescribirlas).
  Estado vacío: "Ejecuta tu programa para ver aquí lo que reporta `melden`." Pie con la duración y, si aplica,
  "Salida recortada".
- **Errores**: tarjeta con la etiqueta en español (Léxico, Sintáctico, Semántico, De ejecución, Tiempo
  agotado), "Línea L, columna C", el mensaje exacto del intérprete y el botón "Ir a la línea". En el editor:
  diagnóstico de CodeMirror en la posición (subrayado y marca en el margen), que se limpia al editar o al
  volver a ejecutar.
- **API caída**: "No hay conexión con el intérprete. Inicia la API con `mvn -f api/pom.xml spring-boot:run` y
  vuelve a intentar."
- **Limpiar código**: vacía el editor como una transacción que se puede deshacer (Ctrl/Cmd+Z).
  **Limpiar consola**: vuelve al estado vacío.
- **Ejemplo inicial**: el editor abre con **Fibonacci** (primeros 10 términos con `regelkreis`, `setzen` y
  `melden`), comentado en español; el botón lo vuelve a cargar (también deshacible). Ya se verificó con el
  intérprete real. La salida muestra `0.0, 1.0, 1.0, 2.0…` porque `pegel` es decimal: es el comportamiento
  real del intérprete y no se oculta.
- **Teclado**: Tab indenta dentro del editor; Esc y luego Tab sale del editor (comportamiento estándar de
  CodeMirror con `indentWithTab`). El atajo de ejecutar se muestra junto al botón.

## Validación de ejemplos

Nueva prueba Java `EjemplosDelSitioTest` (en `api/`) que ejecuta cada `web/src/ejemplos/*.jr` con
`EjecutorInterprete` y exige `exito == true`. Así `mvn install` falla si un ejemplo publicado deja de ser
válido. Las lecciones del tutorial reutilizarán este mecanismo.

## Pruebas del frontend

- **Vitest**: clasificación de tokens de Junior (tabla de casos), cliente de la API (respuesta exitosa, error
  del programa, API caída), conversión de línea/columna a posición del editor y formato de los errores.
- **Navegador**: verificación de punta a punta con API real en escritorio y móvil, incluidos los estados
  vacío, ejecutando, éxito, cada tipo de error y API caída; capturas para las evidencias de la entrega.

## Decisiones del implementador (marcadas como tales)

- Conversión de posición: `pos = línea.from + (columna − 1)`, limitada al final de la línea; el subrayado
  cubre la palabra en esa posición (o 1 carácter). Errores en `<EOF>` se marcan al final del documento.
- `PUBLIC_API_URL` con valor por defecto en código y `web/.env.example` documentado.
- Escala de espaciado, marcado de componentes y tiempos exactos de animación quedan a criterio del
  implementador dentro de este sistema.
- Se añade `.astro/` al `.gitignore`. El README suma cómo levantar el frontend.
