---
titulo: Sintaxis básica
orden: 1
resumen: "La forma de todo programa en Junior, sus símbolos propios y los comentarios."
ejemplo: sintaxis-basica
pruebalo: "cambia el texto de la primera instrucción melden por tu nombre y vuelve a ejecutar."
---

Junior usa palabras en alemán y símbolos propios para marcar dónde empieza y dónde termina cada parte de un programa. En cuanto reconoces esos símbolos, el resto se lee como cualquier lenguaje que ya conoces.

## La forma de un programa

Todo programa empieza con `haus`, sigue con su nombre entre `#` y termina con un bloque que contiene las instrucciones:

```
haus #Nombre del programa# &
    instrucciones;
&
```

## Los símbolos de Junior

| Símbolo | Para qué sirve | En otros lenguajes |
|---|---|---|
| `& … &` | Abre y cierra un bloque | `{ … }` |
| `~ … ~` | Encierra una condición o agrupa una expresión | `( … )` |
| `# … #` | Encierra un texto | `" … "` |
| `;` | Termina una instrucción | `;` |

El mismo símbolo abre y cierra: el primer `&` abre el bloque y el siguiente lo cierra.

## Comentarios

`//` comenta hasta el final de la línea y `/* … */` puede ocupar varias líneas. El intérprete los ignora.

## En la consola

La primera línea siempre es el nombre del programa. Después aparece una línea por cada `melden`, con la etiqueta «Notificación».

Junior distingue mayúsculas de minúsculas: escribe las palabras reservadas en minúsculas (`haus`, `melden`). También acepta su versión en MAYÚSCULAS, pero no mezclas como `Haus`.
