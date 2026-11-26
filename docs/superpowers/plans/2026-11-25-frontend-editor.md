# Estructura del sitio y editor — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sitio Astro con navegación y logotipo de Junior, y la página `/editor` que ejecuta programas con el intérprete real y muestra salida y errores.

**Architecture:** Astro genera páginas estáticas (`/`, `/tutorial`, `/editor`). El editor es una isla en TypeScript sin framework: CodeMirror 6 con un lenguaje `StreamLanguage` para Junior, un cliente `fetch` hacia `POST /api/ejecutar` y una consola que se dibuja a partir de un modelo de vista puro (probado con Vitest). Una prueba Java valida que los ejemplos del sitio corren en el intérprete.

**Tech Stack:** Astro 7.4.11, Tailwind CSS 4.3.5 (`@tailwindcss/vite`), CodeMirror 6 (`@codemirror/state` 6.7.6, `view` 6.43.15, `language` 6.13.1, `commands` 6.11.1, `lint` 6.9.7), Vitest 5.1.0, Fontsource Noto Sans / Noto Sans Mono 5.3.0, Node 22 + npm.

**Spec:** `docs/superpowers/specs/2026-11-25-frontend-editor-design.md`

## Global Constraints

- Versiones exactas (sin `^`) en `web/package.json`; nada desde CDN ni Google Fonts.
- Textos en español, de tú. Créditos del pie: "Junior · Proyecto de Lenguajes y Autómatas II · Jorge Mateo Rangel Moreno y Rogelio Orozco Avila".
- Colores: fondo `#F4F3F6`, tinta `#1F1D24`, secundario `#5E5A66`, bordes `#DCD8E2`, superficie `#FFFFFF`, primario `#5B3A6E`, error `#B3261E`, éxito `#2E7D4F`; onda malva→rosa del video en el encabezado.
- Resaltado: palabras reservadas `#6B3F8A`, tipos `#2F5F7F`, categorías/eventos/estados `#8C3A62`, delimitadores `& ~ ^` `#A3346F` en negrita, textos `#2E7D4F`, números/horas `#9A4A1C`, comentarios `#75707D` itálica.
- Fuentes: Noto Sans (interfaz y títulos), Noto Sans Mono (código).
- URL de la API: `import.meta.env.PUBLIC_API_URL ?? "http://localhost:8080"`.
- WCAG 2.1 AA: foco visible, todo operable con teclado, `prefers-reduced-motion` respetado.
- Ningún archivo de `interprete/` se modifica.

## Review Focus

1. **API apagada**: Ejecutar sin la API corriendo debe mostrar en la consola el mensaje con el comando `mvn -f api/pom.xml spring-boot:run`, nunca un error genérico ni quedarse "Ejecutando…" (prueba en Tarea 3).
2. **Error al final del archivo**: un error sintáctico en `<EOF>` o con línea/columna fuera del documento debe marcarse al final, sin lanzar excepción (prueba en Tarea 3).
3. **Doble clic en Ejecutar**: dos clics rápidos no deben enviar dos peticiones ni intercalar resultados (prueba en Tarea 5).
4. **`&&` frente a `&` y `#` escapado**: el resaltado no debe pintar `&&` como delimitador de bloque ni cortar `#a\#b#` en dos textos (prueba en Tarea 2).
5. **Salida enorme o recortada**: 1000 líneas o `salidaTruncada` deben mostrarse con su aviso, sin congelar la página (prueba en Tarea 5).

---

### Task 1: Proyecto Astro, sistema visual, logotipo y navegación

**Files:**
- Create: `web/package.json`, `web/astro.config.mjs`, `web/vitest.config.ts`, `web/.env.example`, `web/src/styles/global.css`, `web/src/components/Logo.astro`, `web/src/components/Encabezado.astro`, `web/src/components/Pie.astro`, `web/src/layouts/Base.astro`, `web/src/pages/index.astro`, `web/src/pages/tutorial/index.astro`, `web/src/pages/editor.astro` (esqueleto), `web/public/favicon.svg`, `web/src/lib/navegacion.ts`
- Modify: `.gitignore` (añadir `.astro/`)
- Test: `web/src/lib/navegacion.test.ts`

**Interfaces:**
- Produces: `Base.astro` con props `{ titulo: string; descripcion: string }` y `<slot />`; `esPaginaActual(rutaActual: string, href: string): boolean`; `ENLACES: ReadonlyArray<{ href: string; texto: string }>` = Inicio `/`, Tutorial `/tutorial`, Editor `/editor`.

- [ ] **Step 1:** Crear `web/package.json` (scripts `dev`, `build`, `preview`, `test` = `vitest run`; dependencias con las versiones del Tech Stack) y correr `npm install` en `web/`.
- [ ] **Step 2: Prueba que falla** — `navegacion.test.ts`:

```ts
expect(esPaginaActual("/", "/")).toBe(true);
expect(esPaginaActual("/editor", "/")).toBe(false);       // Inicio no se marca en otras páginas
expect(esPaginaActual("/tutorial/", "/tutorial")).toBe(true);
expect(esPaginaActual("/tutorial/variables", "/tutorial")).toBe(true);
expect(esPaginaActual("/editor", "/tutorial")).toBe(false);
expect(ENLACES.map((e) => e.texto)).toEqual(["Inicio", "Tutorial", "Editor"]);
```

- [ ] **Step 3:** `npm test` → FAIL (módulo inexistente).
- [ ] **Step 4:** Implementar `navegacion.ts`, tokens de color y fuentes en `global.css` (`@import "tailwindcss"` + `@theme` con los colores de Global Constraints), `Logo.astro` (casa con `&` dentro, SVG con `<title>Junior</title>`, variantes `completo`/`isotipo`), `Encabezado.astro` (franja con la onda, enlaces con `aria-current="page"`, menú móvil con `<button aria-expanded aria-controls>`), `Pie.astro`, `Base.astro`, páginas provisionales con texto honesto y enlace al editor.
- [ ] **Step 5:** `npm test` → PASS; `npm run build` → sin errores; revisar `/`, `/tutorial`, `/editor` en el navegador a 1280 px y 375 px.
- [ ] **Step 6: Commit** — `feat(web): proyecto Astro con navegación, logotipo y sistema visual`.

### Task 2: Lenguaje Junior para CodeMirror

**Files:**
- Create: `web/src/editor/lenguaje-junior.ts`
- Test: `web/src/editor/lenguaje-junior.test.ts`

**Interfaces:**
- Produces: `junior: StreamLanguage<EstadoJunior>`, `resaltadoJunior: Extension` (HighlightStyle con los colores de Global Constraints), y `clasificar(codigo: string): Array<[texto: string, tipo: string | null]>` que recorre el código con el mismo `token()` (para pruebas).

- [ ] **Step 1: Prueba que falla** — tabla de casos con `clasificar`:

```ts
["haus", "keyword"], ["HAUS", "keyword"], ["regelkreis", "keyword"], ["beiEreignis", "keyword"],
["pegel", "typeName"], ["zeitpunkt", "typeName"],
["licht", "atom"], ["bewegung", "atom"], ["an", "bool"], ["aus", "bool"],
["&", "brace"], ["~", "brace"], ["^", "brace"],
["&&", "operator"], ["||", "operator"], ["==", "operator"], ["<=", "operator"],
["#Hola Welt#", "string"], ["#a\\#b#", "string"],
["18.5", "number"], ["22:30", "number"],
["// comentario", "comment"],
["hauptLicht", "variableName"], ["einschaltenX", "variableName"], ["anzahl", "variableName"],
```

más un comentario de bloque que abarca dos líneas (`"/* uno\ndos */"` → ambos fragmentos `comment`, el estado persiste entre líneas).
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar el `StreamParser` (listas de palabras tomadas de `interprete/src/main/antlr4/com/example/Junior.g4`, con sus alias en mayúscula; `&&` se prueba antes que `&`; las horas `HH:MM` antes que los números) y `resaltadoJunior`.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5: Commit** — `feat(web): resaltado de sintaxis de Junior para CodeMirror`.

### Task 3: Cliente de la API y posiciones de error

**Files:**
- Create: `web/src/editor/api.ts`, `web/src/editor/errores.ts`
- Test: `web/src/editor/api.test.ts`, `web/src/editor/errores.test.ts`

**Interfaces:**
- Produces:
  - Tipos `TipoError = "LEXICO" | "SINTACTICO" | "SEMANTICO" | "EJECUCION" | "TIEMPO_AGOTADO" | "SOLICITUD_INVALIDA" | "SIN_CONEXION"`, `ErrorJunior { tipo; linea: number | null; columna: number | null; mensaje: string }`, `ResultadoEjecucion { exito; salida: string[]; error: ErrorJunior | null; salidaTruncada; duracionMs }` (iguales al JSON de la API; `SIN_CONEXION` sólo existe en el frontend).
  - `ejecutarCodigo(codigo: string, opciones?: { url?: string; fetch?: typeof fetch }): Promise<ResultadoEjecucion>` — nunca rechaza.
  - `etiquetaDeError(tipo: TipoError): string`.
  - `rangoDelError(doc: Text, linea: number | null, columna: number | null): { desde: number; hasta: number } | null` (`Text` de `@codemirror/state`).

- [ ] **Step 1: Pruebas que fallan** — `api.test.ts` con un `fetch` de prueba:
  - respuesta 200 → devuelve el JSON tal cual y hace `POST` a `http://localhost:8080/api/ejecutar` con `{"codigo": ...}` y `Content-Type: application/json`;
  - respuesta 400 con cuerpo JSON → devuelve ese cuerpo (`error.tipo === "SOLICITUD_INVALIDA"`);
  - `fetch` que rechaza (`TypeError: Failed to fetch`) → `{ exito: false, salida: [], error: { tipo: "SIN_CONEXION", ... } }` cuyo mensaje contiene `mvn -f api/pom.xml spring-boot:run`.
  `errores.test.ts`:
  - etiquetas: `LEXICO` → "Error léxico", `SINTACTICO` → "Error sintáctico", `SEMANTICO` → "Error semántico", `EJECUCION` → "Error de ejecución", `TIEMPO_AGOTADO` → "Tiempo agotado", `SOLICITUD_INVALIDA` → "Solicitud inválida", `SIN_CONEXION` → "Sin conexión";
  - doc `"haus #P# &\n  melden 1 / 0;\n&"`, línea 2, columna 10 → `{ desde: 20, hasta: 21 }` (palabra/carácter en esa posición);
  - columna mayor que la línea → se limita al final de la línea;
  - línea mayor que el documento (error en `<EOF>`) → rango al final del documento;
  - línea o columna `null` → `null`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar `api.ts` y `errores.ts`.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5: Commit** — `feat(web): cliente de la API y ubicación de errores en el editor`.

### Task 4: Ejemplo inicial validado por el intérprete

**Files:**
- Create: `web/src/ejemplos/fibonacci.jr`, `api/src/test/java/com/example/api/EjemplosDelSitioTest.java`

**Interfaces:**
- Produces: `web/src/ejemplos/fibonacci.jr` (importado en Task 5 con `?raw`).

- [ ] **Step 1: Prueba que falla** — `EjemplosDelSitioTest` lista `../web/src/ejemplos/*.jr`, exige que haya al menos uno (`assertFalse(ejemplos.isEmpty())`) y, para cada uno, `assertTrue(ejecutor.ejecutar(codigo).exito())` con el nombre del archivo y el error en el mensaje.
- [ ] **Step 2:** `mvn -B -f api/pom.xml test -Dtest=EjemplosDelSitioTest` → FAIL (no hay ejemplos).
- [ ] **Step 3:** Escribir `fibonacci.jr`: primeros 10 términos con `regelkreis`, `setzen` y `melden`, comentado en español (versión ya probada en el diseño).
- [ ] **Step 4:** Repetir el comando → PASS.
- [ ] **Step 5: Commit** — `test: validar los ejemplos del sitio con el intérprete real`.

### Task 5: Página del editor (editor, consola, Ejecutar, Limpiar, ejemplo)

**Files:**
- Create: `web/src/editor/consola.ts`, `web/src/editor/ejecucion.ts`, `web/src/editor/pagina-editor.ts`
- Modify: `web/src/pages/editor.astro`
- Test: `web/src/editor/consola.test.ts`, `web/src/editor/ejecucion.test.ts`

**Interfaces:**
- Consumes: `junior`, `resaltadoJunior` (Task 2); `ejecutarCodigo`, `etiquetaDeError`, `rangoDelError`, tipos (Task 3); `fibonacci.jr?raw` (Task 4).
- Produces:
  - `modeloDeConsola(r: ResultadoEjecucion): { lineas: string[]; error: { etiqueta: string; ubicacion: string | null; mensaje: string; linea: number | null } | null; pie: string }` — `ubicacion` = "Línea 3, columna 10"; `pie` = "Terminó en 95 ms" y, si `salidaTruncada`, añade "· Salida recortada al límite de la API".
  - `crearEjecutor(ejecutar: (codigo: string) => Promise<ResultadoEjecucion>): (codigo: string) => Promise<ResultadoEjecucion | null>` — devuelve `null` sin llamar a `ejecutar` si ya hay una ejecución en curso.

- [ ] **Step 1: Pruebas que fallan**
  - `consola.test.ts`: éxito con 2 líneas → `lineas` iguales, `error` null, `pie` "Terminó en 95 ms"; error semántico L3 C10 → `etiqueta` "Error semántico", `ubicacion` "Línea 3, columna 10", `mensaje` exacto del intérprete, `linea` 3; `TIEMPO_AGOTADO` sin posición → `ubicacion` null; `salidaTruncada: true` con 1000 líneas → 1000 `lineas` y `pie` contiene "Salida recortada".
  - `ejecucion.test.ts`: dos llamadas seguidas mientras la primera está pendiente → `ejecutar` se llama una vez y la segunda devuelve `null`; al resolverse la primera, una tercera llamada sí ejecuta.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar `consola.ts` y `ejecucion.ts`.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Implementar `editor.astro` + `pagina-editor.ts` según la sección "Página del editor" del diseño: barra (Ejecutar con atajo visible, Ejemplo inicial, Limpiar código, Limpiar consola), CodeMirror (`lineNumbers`, `history`, `indentWithTab`, `junior`, `resaltadoJunior`, keymap `Mod-Enter` → ejecutar), consola `aria-live="polite"` dibujada con `DocumentFragment`, diagnósticos con `setDiagnostics` (se limpian al editar y al volver a ejecutar), "Ir a la línea" mueve el cursor y enfoca el editor, Limpiar código/Ejemplo como transacciones deshacibles, LED "la señal" (pulso malva mientras corre, verde/rojo al terminar; sin animación con `prefers-reduced-motion`), escritorio en dos columnas y móvil apilado.
- [ ] **Step 6:** Con la API corriendo (`mvn -f api/pom.xml spring-boot:run`) y `npm run dev`, verificar en el navegador: ejemplo inicial ejecuta y muestra 0.0…34.0; error léxico, sintáctico y semántico subrayados y con "Ir a la línea"; doble clic no duplica; Limpiar código se deshace con Cmd/Ctrl+Z; con la API apagada aparece el mensaje con el comando.
- [ ] **Step 7: Commit** — `feat(web): editor con consola y ejecución real contra la API`.

### Task 6: Pulido, verificación y documentación

**Files:**
- Modify: `README.md` (arquitectura con `web/`, requisitos Node 22, cómo correr el frontend, `PUBLIC_API_URL`)
- Create: surface brief de Impeccable para `web/src/pages/editor.astro` (contrato de dirección, `seed: none (pinned)`)

- [ ] **Step 1:** Correr `impeccable detect` sobre `web/src` y corregir lo mecánico.
- [ ] **Step 2:** Capturas a 1280 px y 375 px de `/` y `/editor` (estados: vacío, éxito, error, API caída) y revisión de foco con teclado.
- [ ] **Step 3:** `npm test` y `npm run build` en `web/`; `mvn -B install` en la raíz → todo en verde.
- [ ] **Step 4:** Actualizar el README.
- [ ] **Step 5: Commit** — `docs: frontend en el README y verificación del editor`.
