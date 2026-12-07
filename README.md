# Junior: plataforma web de aprendizaje

Junior es un lenguaje de programación para casas inteligentes, con palabras reservadas en alemán y
símbolos propios. Lo desarrollamos en Java con ANTLR4 y el patrón Visitor. Esta plataforma web lo
presenta, enseña a usarlo y ejecuta programas con su intérprete original.

**Proyecto 2 (T4) de Lenguajes y Autómatas II**, por Jorge Mateo Rangel Moreno y Rogelio Orozco Avila.

| Módulo | En línea | En local | Qué ofrece |
|---|---|---|---|
| Landing page | [Inicio](https://proyecto-lenguaje-junior.vercel.app) | `/` | Presenta el lenguaje con un video y un ejemplo que se puede ejecutar. |
| Tutorial interactivo | [Tutorial](https://proyecto-lenguaje-junior.vercel.app/tutorial) | `/tutorial` | Ocho lecciones con ejemplos editables. **Probar código en el editor** los lleva al editor. |
| Editor en línea | [Editor](https://proyecto-lenguaje-junior.vercel.app/editor) | `/editor` | Escribe, ejecuta, importa y exporta programas `.jr`. Marca los errores en el código. |

Así se calcula un factorial en Junior:

```text
haus #Factorial# &
    wert pegel n = 5;
    wert pegel resultado = 1;

    regelkreis ~n > 1~ &
        setzen resultado = resultado * n;
        setzen n = n - 1;
    &

    melden #Factorial: # + resultado;
&
```

Al ejecutarlo, la consola muestra:

```text
Programa Junior: #Factorial#
Notificación: Factorial: 120.0
```

## Arquitectura

El navegador nunca interpreta código Junior: el sitio envía el programa a la API, y esta lo ejecuta con
el intérprete de Java.

```text
┌──────────────────────────────────────────────────────────────┐
│ Sitio web (web/)                                             │
│ Astro + CodeMirror                                           │
└──────────────────────────────────────────────────────────────┘
   │ 1. POST /api/ejecutar         ▲ 4. JSON con la salida
   ▼    con el código              │    o el error
┌──────────────────────────────────────────────────────────────┐
│ API REST (api/)                                              │
│ Spring Boot                                                  │
└──────────────────────────────────────────────────────────────┘
   │ 2. Archivo temporal           ▲ 3. Salida y errores
   ▼    programa.jr                │    del programa
┌──────────────────────────────────────────────────────────────┐
│ Intérprete original (interprete/)                            │
│ Lexer → Parser → Visitor                                     │
└──────────────────────────────────────────────────────────────┘
```

| Ruta | Contenido |
|---|---|
| `interprete/` | Intérprete original: gramática `Junior.g4`, `JuniorCustomVisitor`, `Value` y `Main`. |
| `api/` | API REST que recibe el código y ejecuta el intérprete. |
| `web/` | Sitio con los tres módulos. |
| `web/src/content/lecciones/` | Teoría de las lecciones, en Markdown. |
| `web/src/ejemplos/` | Programas `.jr` que se muestran en el sitio. |
| `pom.xml` | Compila y prueba el intérprete y la API con un solo comando. |
| `Dockerfile`, `render.yaml` | Configuración para publicar la API en línea. |

## Tecnologías

| Parte | Tecnologías |
|---|---|
| Intérprete | Java y ANTLR 4.9.2 |
| API | Java 17, Spring Boot 3.5 y Maven |
| Sitio web | Astro 7, TypeScript, Tailwind CSS 4 y CodeMirror 6 (editor de código) |
| Pruebas | JUnit 5 y Vitest |
| Despliegue | Vercel (sitio) y Render con Docker (API) |

## Instalación y ejecución local

Se necesita [Java 17 o superior](https://adoptium.net), [Maven 3.9 o superior](https://maven.apache.org/download.cgi),
[Node.js 22 o superior](https://nodejs.org) y Git.

1. Clona el repositorio y entra a su carpeta:

   ```bash
   git clone https://github.com/rogerts-oa/proyecto-lenguaje-junior.git
   cd proyecto-lenguaje-junior
   ```

2. Compila el intérprete y la API. Este comando también corre sus pruebas:

   ```bash
   mvn install
   ```

3. Inicia la API y deja esta terminal abierta:

   ```bash
   mvn -f api/pom.xml spring-boot:run
   ```

   Para comprobar que funciona, abre <http://localhost:8080/api/salud>: debe responder `{"estado":"activa"}`.

4. En otra terminal, desde la misma carpeta, instala las dependencias del sitio e inícialo:

   ```bash
   npm --prefix web install
   npm --prefix web run dev
   ```

5. Abre <http://localhost:4321>.

Si el editor muestra «Sin conexión», la API del paso 3 no está activa. Para usar una API en otra
dirección, copia `web/.env.example` como `web/.env` y cambia `PUBLIC_API_URL`.

## Modificaciones para integrar el backend

**El intérprete no se modificó.** Los seis archivos de `interprete/` son copias idénticas de los del
[repositorio original, commit `088f0ae`](https://github.com/rogerts-oa/milenguaje-ejercicios/tree/088f0ae/demo).
Como es un programa de consola, la API se encarga de adaptarlo a la web:

| Cómo funciona el intérprete | Qué hace la API |
|---|---|
| Lee el programa de un archivo `.jr`. | Guarda el código recibido en un archivo temporal y le pasa su ruta al `Main`. |
| Escribe la salida en la consola, entre líneas `START:` y `FINISH:`. | Captura la salida, quita esas dos líneas y devuelve el resto en JSON. |
| Se detiene con una excepción cuando encuentra un error. | Convierte el mensaje en un error con tipo, línea y columna, que el editor marca en el código. |
| Comparte una sola consola por proceso de Java. | Ejecuta cada programa en su propio proceso para que las salidas no se mezclen. |
| Su único límite es de 100 000 repeticiones por ciclo. | Detiene el programa a los 5 segundos, le da 128 MB de memoria, acepta hasta 100 KB de código y devuelve hasta 1000 líneas o 100 000 caracteres. |

Además, la API permite por CORS las peticiones del sitio, que se sirve desde otro puerto. Los límites y
los orígenes permitidos se configuran en
[`application.properties`](api/src/main/resources/application.properties).

### Comunicación con la API

El sitio envía el programa a `POST /api/ejecutar`:

```json
{ "codigo": "haus #Prueba# &\n  melden #antes#;\n  melden 10 / 0;\n&" }
```

La respuesta incluye lo que el programa alcanzó a imprimir y el error, si lo hubo:

```json
{
  "exito": false,
  "salida": ["Programa Junior: #Prueba#", "Notificación: antes"],
  "error": {
    "tipo": "SEMANTICO",
    "linea": 3,
    "columna": 10,
    "mensaje": "Error semántico (línea 3, columna 10): división entre cero"
  },
  "salidaTruncada": false,
  "duracionMs": 65
}
```

Un programa con errores también responde `200`, porque la petición sí se atendió. El tipo puede ser
`LEXICO`, `SINTACTICO`, `SEMANTICO`, `EJECUCION` o `TIEMPO_AGOTADO`. Si la petición está mal formada
(`400`) o el código es demasiado grande (`413`), el tipo es `SOLICITUD_INVALIDA`.

## Pruebas

Las pruebas automáticas son 40 de Java, que incluyen ejecuciones con el intérprete real, y 70 del sitio:

```bash
mvn test
npm --prefix web test
```

También comprobamos estos casos con la aplicación en local:

| Caso | Qué se hizo | Resultado |
|---|---|---|
| Ejecución correcta | Ejecutar el ejemplo Fibonacci en el editor. | Muestra los diez términos, de `0.0` a `34.0`. |
| Error léxico | Ejecutar `wert pegel a = 5 $ 2;`. | Señala el símbolo `$` con su línea y columna. |
| Error sintáctico | Omitir un `;`. | `missing ';' at 'melden'`, con su línea y columna. |
| Error semántico | Ejecutar `melden 10 / 0;`. | `división entre cero`, con la línea marcada en el editor. |
| Importación | Importar `factorial.jr` y ejecutarlo. | Carga el código y muestra `Factorial: 120.0`. |
| Importación no válida | Importar un archivo `.txt`. | Lo rechaza y pide un archivo `.jr`. |
| Exportación | Exportar el programa del editor. | Descarga `programa.jr` con el mismo código. |
| Del tutorial al editor | Presionar **Probar código en el editor** en la lección de ciclos. | El editor se abre con ese ejemplo. |
| API apagada | Detener la API y ejecutar un programa. | Muestra «Sin conexión» y cómo iniciar la API. |

## Despliegue

Vercel publica el sitio y [Render](https://junior-api-qcdj.onrender.com/api/salud) ejecuta la API, porque
Vercel no ejecuta Java. Ambos se actualizan con cada cambio en la rama `main`. El servicio gratuito de
Render se suspende cuando no se usa, así que la primera ejecución en línea puede tardar cerca de un minuto.
