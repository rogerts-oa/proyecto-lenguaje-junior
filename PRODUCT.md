# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro + Tailwind CSS para el frontend (`web/`), elegido por el equipo. Backend ya existente: API Spring Boot (`api/`) que ejecuta el intérprete Java original (`interprete/`, ANTLR4 + Visitor) en un proceso aparte. Editor de código: CodeMirror 6 (decisión delegada).

## Users

Estudiantes que ya dominan los fundamentos de programación (variables, condiciones, ciclos) y buscan aprender un lenguaje de programación más. Llegan a Junior como a cualquier lenguaje nuevo: quieren ver cómo se escriben en él los algoritmos que ya conocen (Fibonacci, factorial, sumatorias), entender su sintaxis en alemán y sus delimitadores propios, y probar programas sin instalar nada. Audiencia secundaria: la docente de Lenguajes y Autómatas II, que evalúa la plataforma en una demostración en vivo.

## Product Purpose

Dar a conocer, enseñar y ejecutar programas del lenguaje Junior. Tres módulos: landing page, tutorial interactivo y editor en línea con ejecución real. El éxito es que un estudiante pase del tutorial al editor y ejecute su propio programa, y que cada requisito de la rúbrica (T4 Proyecto 2) se pueda demostrar funcionando.

## Positioning

Junior es un lenguaje propio para automatización de casas inteligentes: palabras reservadas en alemán (`haus`, `zimmer`, `geraet`, `beiEreignis`, `einschalten`) y delimitadores simétricos propios (`&` bloques, `~` condiciones, `^` colecciones, `#` textos). Toda ejecución pasa por el intérprete real del equipo; no hay simulación en JavaScript ni resultados predefinidos.

## Operating Context

- Funciona por completo en una computadora local: frontend en su servidor de desarrollo y API en `http://localhost:8080`. No se publica en internet.
- Flujo principal: leer una lección → "Probar código" → el ejemplo se carga en el editor → Ejecutar → ver salida o errores en la consola.
- Archivos de código con extensión `.jr`.

## Capabilities and Constraints

- `POST /api/ejecutar` devuelve `exito`, `salida` (líneas del intérprete), `error` (`LEXICO`, `SINTACTICO`, `SEMANTICO`, `EJECUCION`, `TIEMPO_AGOTADO`, `SOLICITUD_INVALIDA`, con línea y columna cuando aplica), `salidaTruncada` y `duracionMs`.
- La única salida del lenguaje es `melden`; no hay instrucción de entrada. Los valores `pegel` se imprimen como decimales (`22.0`) y `schaltzustand` como `true`/`false`.
- La ejecución de dispositivos y eventos es conceptual: `einschalten`/`ausschalten` validan referencias pero no imprimen nada; `beiEreignis` ejecuta su bloque una vez.
- Diferencias con la documentación en PDF que los textos y ejemplos deben respetar: las habitaciones se declaran con `zimmer` (no `raum`); `lage` exige también `zweig` y `ersatzweg`; `beiEreignis uhr.zeit == ...` sólo acepta una hora literal.
- No se modifica la lógica del intérprete. No hay registro de usuarios, base de datos ni almacenamiento en la nube.

## Brand Commitments

- Nombre: **Junior**. Lemas del video del equipo: "Junior: Tu hogar en código", "Tu hogar, expresado en código", "Dale estructura a tus ideas de automatización".
- Voz: español, de tú, cercana y directa; sin explicar lo básico de programación.
- Créditos visibles: Jorge Mateo Rangel Moreno y Rogelio Orozco Avila, "Proyecto de Lenguajes y Autómatas II".
- El video del equipo es la referencia de identidad y será el hero de la landing.
- Junior es independiente de cualquier otra marca o empresa llamada "Junior".

## Evidence on Hand

- Video: `~/Documents/ITM/7mo semestre/Lenguajes y Autómatas II/Junior/Junior tu hogar en código.mp4` (54 s, 2560×1440, H.264 + AAC con narración, 6.7 MB).
- Programa de muestra validado: `interprete/src/test/resources/test.jr` ("Casa Junior").
- Documentación del lenguaje (PDF del equipo) y la gramática `interprete/src/main/antlr4/com/example/Junior.g4`.
- No existen testimonios, usuarios reales, métricas ni logotipo previo; no se deben inventar.

## Product Principles

1. Ejecución real siempre: cada resultado que ve el usuario sale del intérprete original.
2. Los ejemplos sólo muestran lo que el intérprete acepta hoy; si un ejemplo no corre, no se publica.
3. Los ejemplos son de nivel fundamentos de programación (Fibonacci, factorial, sumatorias, tablas de multiplicar, mayor y menor): el estudiante reconoce el algoritmo y se concentra en cómo se escribe en Junior. Las instrucciones de casa inteligente (`zimmer`, `geraet`, `beiEreignis`) se enseñan como un tema más, no como el contexto de todos los ejemplos.
4. Los errores se explican: tipo, línea y columna en lenguaje claro, y el editor señala dónde.
5. Funciona sin internet en una sola computadora.
6. Funcionalidad e integración antes que decoración.

## Accessibility & Inclusion

Meta WCAG 2.1 AA: contraste suficiente, navegación completa con teclado (incluido el editor y sus atajos), foco visible y respeto a `prefers-reduced-motion`.
