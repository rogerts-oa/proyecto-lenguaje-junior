# Plataforma de Aprendizaje — Lenguaje Junior

Plataforma web para dar a conocer, aprender y ejecutar programas escritos en **Junior**,
un lenguaje de programación para automatización de casas inteligentes, con palabras
reservadas en alemán, desarrollado con ANTLR4 y el patrón Visitor en Java.

Proyecto 2 (T4) de la asignatura **Lenguajes y Autómatas II**.

## Módulos

1. **Landing page** (`/`): presentación del lenguaje con el video del equipo (se reproduce en silencio
   con subtítulos), su identidad, un ejemplo que se ejecuta con el intérprete real y accesos al
   tutorial y al editor.
2. **Tutorial interactivo**: sintaxis, tipos, operadores, decisiones, ciclos y E/S.
3. **Editor en línea**: escritura y ejecución real de programas Junior contra el intérprete Java.

## Arquitectura

```
Sitio web — Astro + Tailwind (web/), en http://localhost:4321
   │  la página /editor (CodeMirror 6) envía el programa:
   │  POST /api/ejecutar   {"codigo": "haus #...# & ... &"}
   ▼
API REST — Spring Boot (api/)
   │  1. guarda el código en un archivo temporal programa.jr
   │  2. lanza una JVM hija:  java -cp <interprete> com.example.Main programa.jr
   ▼
Intérprete ORIGINAL sin cambios (interprete/)
   │  JuniorLexer → JuniorParser → JuniorCustomVisitor
   │  escribe la salida en stdout y los errores como excepción en stderr
   ▼
API REST
   │  3. lee stdout/stderr con límites, quita las líneas de control del Main
   │  4. clasifica el error (léxico, sintáctico, semántico, ejecución, tiempo)
   ▼
Sitio web  ←  {"exito": ..., "salida": [...], "error": {...}}
              la consola muestra la salida; el error se subraya en el editor
```

## Estructura del repositorio

| Ruta          | Contenido                                                                 |
|---------------|---------------------------------------------------------------------------|
| `interprete/` | Intérprete Junior original (gramática ANTLR4, Visitor, `Main`). **Sin cambios.** |
| `api/`        | API REST en Spring Boot que ejecuta el intérprete.                         |
| `web/`        | Sitio en Astro + Tailwind: Inicio, Tutorial y Editor con consola.          |
| `web/public/video/` | Video de presentación, su portada y sus subtítulos en WebVTT.       |
| `web/src/ejemplos/` | Programas de ejemplo del sitio (el del editor y los de cada lección); una prueba los ejecuta con el intérprete. |
| `web/src/content/lecciones/` | Teoría de cada lección del tutorial, en Markdown.                    |
| `pom.xml`     | POM agregador: compila y prueba ambos módulos con un solo comando.         |
| `Dockerfile`, `render.yaml` | Imagen y servicio de la API para el despliegue en línea (Render). |

## Requisitos

- Java 17 o superior (probado con Java 21).
- Maven 3.9 o superior.
- Node.js 22 o superior, con npm.

## Ejecución local

1. Compilar el intérprete y la API, y correr todas las pruebas (desde la raíz del repositorio):

   ```bash
   mvn install
   ```

2. Iniciar la API en `http://localhost:8080`:

   ```bash
   mvn -f api/pom.xml spring-boot:run
   ```

3. En otra terminal, instalar las dependencias del sitio (solo la primera vez):

   ```bash
   npm --prefix web install
   ```

4. Iniciar el sitio y abrir `http://localhost:4321`:

   ```bash
   npm --prefix web run dev
   ```

   La landing está en `http://localhost:4321` (usa `localhost`, no `127.0.0.1`: el servidor de
   desarrollo de Astro escucha solo en `localhost`). El editor, en `/editor`, abre con el ejemplo
   Fibonacci; presiona **Ejecutar** o Cmd/Ctrl+Enter. El tutorial está en `/tutorial`: cada
   lección ejecuta su ejemplo al abrirse y lo puedes editar y volver a ejecutar. El botón
   **Probar código en el editor** lleva el contenido actual del ejemplo al editor principal.
   En el editor, **Importar .jr** abre un archivo de texto UTF-8 de hasta 100 KB y
   **Exportar .jr** descarga el contenido actual como `programa.jr`. La importación se puede deshacer.
   Si la API está en otra dirección, copia `web/.env.example` a `web/.env` y ajusta
   `PUBLIC_API_URL`.

También puedes probar la API sin el sitio:

```bash
curl -s -X POST http://localhost:8080/api/ejecutar -H 'Content-Type: application/json' -d '{"codigo":"haus #Hola# & melden #Hallo Welt#; &"}'
```

> `web/.npmrc` activa `legacy-peer-deps`: npm 10.9 falla al resolver dependencias
> opcionales de Vitest que este proyecto no usa.

## API

### `GET /api/salud`

Responde `{"estado":"activa"}`. Lo usa el servicio de hospedaje para saber que la API está viva.

### `POST /api/ejecutar`

Petición:

```json
{ "codigo": "haus #Prueba# &\n  wert pegel a = 10 + 5 * 2;\n  melden a;\n&" }
```

Respuesta (`200 OK`):

```json
{
  "exito": true,
  "salida": ["Programa Junior: #Prueba#", "Notificación: 20.0"],
  "error": null,
  "salidaTruncada": false,
  "duracionMs": 95
}
```

Si el programa tiene un error, la respuesta sigue siendo `200 OK`. `salida` conserva lo
que el programa imprimió antes de fallar, y `error` trae el mensaje exacto del intérprete:

```json
{
  "exito": false,
  "salida": ["Programa Junior: #P#", "Notificación: antes"],
  "error": {
    "tipo": "SEMANTICO",
    "linea": 3,
    "columna": 10,
    "mensaje": "Error semántico (línea 3, columna 10): división entre cero"
  },
  "salidaTruncada": false,
  "duracionMs": 59
}
```

| `error.tipo`         | Origen                                                                 | HTTP |
|----------------------|------------------------------------------------------------------------|------|
| `LEXICO`             | Lexer del intérprete (símbolo no reconocido).                          | 200  |
| `SINTACTICO`         | Parser del intérprete (estructura inválida).                           | 200  |
| `SEMANTICO`          | `JuniorCustomVisitor` (tipos, variables, dispositivos, división entre cero). | 200  |
| `EJECUCION`          | Excepción no prevista del intérprete o fallo de su JVM.                | 200  |
| `TIEMPO_AGOTADO`     | El programa superó el tiempo límite y su proceso fue terminado.        | 200  |
| `SOLICITUD_INVALIDA` | Falta `codigo` o el JSON es inválido (400); el código supera 100 KB (413). | 400 / 413 |

## Integración con el intérprete original

### Qué NO se modificó

La gramática (`Junior.g4`), el Visitor (`JuniorCustomVisitor.java`), `Value.java`, `Main.java`,
el `pom.xml` del intérprete y el programa de prueba `test.jr` se copiaron **byte por byte** de
[`rogerts-oa/milenguaje-ejercicios`](https://github.com/rogerts-oa/milenguaje-ejercicios),
rama `develop`, commit `088f0ae`. No se reescribió ni se alteró ninguna regla gramatical,
estructura de control, tipo de dato u operación.

### Cómo se integró (modificaciones técnicas, todas fuera del intérprete)

1. **API REST** (`api/`): nuevo módulo Spring Boot con el endpoint `POST /api/ejecutar`.
2. **Mecanismo de entrada**: el `Main` original lee un archivo `.jr`; la API escribe el código
   recibido en un archivo temporal `programa.jr` y se lo pasa como argumento.
3. **Mecanismo de salida**: el intérprete imprime en `System.out` y reporta los errores lanzando
   excepciones. La API ejecuta el `Main` en una **JVM hija por cada ejecución**, lee su stdout y
   su stderr, quita las líneas de control `START:`/`FINISH:` del `Main` y convierte el mensaje
   de error del intérprete (`Error sintáctico (línea L, columna C): ...`) en JSON.
   - Se usa un proceso aparte porque `System.out` es global: dos ejecuciones simultáneas en
     la misma JVM mezclarían su salida.
4. **Controles de seguridad** (configurables en `api/src/main/resources/application.properties`):

   | Control                          | Valor por defecto |
   |----------------------------------|-------------------|
   | Tiempo límite por ejecución      | 5 s (el proceso se termina a la fuerza) |
   | Memoria máxima de la JVM hija    | 128 MB            |
   | Tamaño máximo del código         | 100 KB            |
   | Salida devuelta como máximo      | 1000 líneas / 100 000 caracteres |
   | Orígenes CORS permitidos         | `localhost` y `127.0.0.1` |

   La JVM hija solo carga el intérprete y el runtime de ANTLR 4.9.2, y el lenguaje Junior no
   tiene instrucciones de acceso a archivos ni a la red.

### Verificar que el intérprete es idéntico al original

Git identifica cada archivo por el hash de su contenido. Estos hashes son iguales en este
repositorio y en el commit `088f0ae` del repositorio original:

| Archivo                                             | Hash (blob de Git)                         |
|-----------------------------------------------------|--------------------------------------------|
| `pom.xml`                                           | `5ce4b2e968a5c7f06c71f2e8eafdd59e17eefb54` |
| `src/main/antlr4/com/example/Junior.g4`             | `1724142300cf8ce0efe9abdda62baa38809e1769` |
| `src/main/java/com/example/JuniorCustomVisitor.java`| `7cfebefcb4865488b07c3edd2d0f8b4c02b2533c` |
| `src/main/java/com/example/Main.java`               | `13128c77fa9a0f54c73cb5b1bc4c2a760b85efd7` |
| `src/main/java/com/example/Value.java`              | `ae36bb042c89580c5d444f5e95b9471eaace5271` |
| `src/test/resources/test.jr`                        | `dcf68862b9d87513d2500b35e788236892d44c21` |

Para comprobarlo en este repositorio:

```bash
git ls-tree -r HEAD interprete/
```

Y en el repositorio original:

```bash
git ls-tree -r 088f0ae demo/
```

En el original también aparecen `demo/target/` y `demo/src/main/antlr4/com/example/.antlr/`:
son archivos generados al compilar (clases y código de ANTLR), no código fuente, por lo que no
se copiaron; Maven los vuelve a generar a partir de `Junior.g4`.

## Pruebas

Para reunir las evidencias de entrega, ejecuta la aplicación local y registra capturas o resultados
de al menos estos casos: (1) ejecutar Fibonacci y comprobar su salida, (2) introducir una instrucción
inválida y verificar el error, (3) importar un `.jr` y comprobar su contenido, (4) exportar y volver
a importar el archivo para comparar el código, (5) verificar la comunicación HTTP con la API y
(6) enviar un ejemplo editado del tutorial al editor principal. Estas instrucciones no sustituyen
las evidencias de una ejecución real.

`mvn install` (o `mvn test`) ejecuta 37 pruebas de Java; las de ejecución lanzan el
intérprete real, sin simulaciones:

- `EjecutorInterpreteTest`: programa válido, el `test.jr` original completo, error semántico
  con salida parcial, tiempo límite con ciclos `regelkreis` anidados y recorte de salida.
- `EjecucionControllerTest`: contrato HTTP/JSON, errores 400/413 y CORS.
- `AnalizadorSalidaTest`: clasificación de errores léxicos, sintácticos, semánticos y de ejecución.
- `LectorAcotadoTest`: lectura de la salida con límites y en UTF-8.
- `EjemplosDelSitioTest`: cada programa de `web/src/ejemplos/` (el del editor, el de la landing y los de las lecciones)
  corre sin errores en el intérprete.

`npm --prefix web test` ejecuta 67 pruebas del sitio (Vitest):

- `lenguaje-junior.test.ts`: resaltado de sintaxis (palabras reservadas y sus alias en
  mayúsculas, `&` frente a `&&`, textos `#...#` con escapes, horas, comentarios).
- `api.test.ts`: petición a la API, respuesta 400, API apagada y respuesta inesperada.
- `errores.test.ts`: etiquetas de error y ubicación de línea/columna en el editor.
- `consola.test.ts` y `ejecucion.test.ts`: lo que muestra la consola y una sola ejecución a la vez.
- `navegacion.test.ts`: página actual marcada en la navegación.
- `lecciones.test.ts`: orden de las lecciones y enlaces a la anterior y la siguiente.

## Tutorial: cómo agregar una lección

1. Escribe el ejemplo en `web/src/ejemplos/lecciones/<tema>.jr` y comprueba que corre:

   ```bash
   mvn -f api/pom.xml test -Dtest=EjemplosDelSitioTest
   ```

2. Crea `web/src/content/lecciones/<tema>.md` con este encabezado y la teoría debajo:

   ```markdown
   ---
   titulo: "Nombre del tema"
   orden: 9
   resumen: "Una línea que diga qué aprende el estudiante."
   ejemplo: "<tema>"
   pruebalo: "un cambio concreto que el estudiante puede hacer al ejemplo."
   ---
   ```

   La lección aparece sola en el índice y en la navegación, en la posición que indica `orden`.
   Si `ejemplo` no corresponde a un archivo `.jr`, `npm --prefix web run build` falla y lo indica.

## Despliegue en línea (opcional)

La rúbrica solo pide que la plataforma funcione en una computadora; este despliegue la publica además
en internet. Vercel no puede ejecutar Java, así que se separa en dos servicios:

| Parte | Dónde | Cómo |
|---|---|---|
| Sitio (`web/`) | Vercel | Astro estático, construido desde la rama `main`. |
| API + intérprete | Render | Imagen Docker del `Dockerfile` de la raíz, definida en `render.yaml`. |

### 1. API en Render

1. En Render: **New → Blueprint**, conecta este repositorio y aplica `render.yaml`. Crea el servicio
   gratuito `junior-api` que se vuelve a desplegar con cada cambio en `main`.
2. Al terminar, copia su URL (por ejemplo, `https://junior-api.onrender.com`) y comprueba que
   `<URL>/api/salud` responde `{"estado":"activa"}`.

El plan gratuito se duerme tras unos minutos sin uso: la primera ejecución puede tardar hasta un
minuto (la consola lo avisa). Variables de entorno de la API:

| Variable | Valor en `render.yaml` | Para qué |
|---|---|---|
| `JUNIOR_CORS_ORIGENES` | `https://proyecto-lenguaje-junior*.vercel.app` | Dominios del sitio que pueden llamar a la API (separados por comas). |
| `JUNIOR_TIEMPO_LIMITE` | `15s` | Tiempo máximo por ejecución (la CPU del plan gratuito es lenta). |
| `JUNIOR_MEMORIA_INTERPRETE` | `96m` | Memoria de la JVM de cada ejecución. |
| `PORT` | la asigna Render | Puerto HTTP. |

### 2. Sitio en Vercel

1. En Vercel: **Add New → Project** e importa este repositorio.
2. **Root Directory**: `web`. Vercel detecta Astro; no hay que cambiar los comandos.
3. **Environment Variables**: `PUBLIC_API_URL` = la URL de Render (sin `/` al final).
4. **Deploy**. La rama de producción es `main`: cada push a `main` publica el sitio.

Si el proyecto de Vercel no se llama `proyecto-lenguaje-junior`, actualiza `JUNIOR_CORS_ORIGENES` en
Render con el dominio que te asigne Vercel.

### Probar la imagen en local

```bash
docker build -t junior-api .
```

```bash
docker run --rm -p 8090:8080 --memory=512m junior-api
```

La API queda en `http://localhost:8090` (por ejemplo, `http://localhost:8090/api/salud`).

## Flujo de ramas

| Rama        | Propósito                                            |
|-------------|------------------------------------------------------|
| `main`      | Producción. Solo recibe merges desde `develop`.      |
| `develop`   | Rama base de integración.                            |
| `feature/*` | Una rama por funcionalidad, creada desde `develop`.  |
