---
titulo: Salida con melden
orden: 7
resumen: "Mostrar textos, números y resultados en la consola con melden."
ejemplo: salida
pruebalo: "agrega una instrucción que muestre «Ana tiene 42.0 puntos» uniendo nombre y puntos."
---

`melden` (notificar) muestra el valor de una expresión en la consola:

```
melden expresión;
```

Acepta cualquier tipo: textos, números, estados, horas o el resultado de un cálculo. Cada `melden` produce una línea que empieza con «Notificación»; si el texto incluye `\n`, lo que sigue aparece en otra línea, sin esa etiqueta.

## Caracteres especiales en un texto

Como `#` cierra un texto, para escribirlo dentro de uno se antepone una barra invertida. Lo mismo vale para otros caracteres:

| Escribes | Obtienes |
|---|---|
| `\#` | `#` |
| `\\` | `\` |
| `\n` | Un salto de línea |
| `\t` | Una tabulación |

## ¿Y la entrada?

Junior no tiene una instrucción para leer datos del usuario: los valores se escriben en el propio programa. Para probar con otros datos, cambia las variables y vuelve a ejecutar.
