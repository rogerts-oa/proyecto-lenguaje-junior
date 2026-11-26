---
titulo: Tipos de datos y variables
orden: 2
resumen: "Los cuatro tipos de Junior y cómo declarar variables con wert."
ejemplo: tipos-de-datos
pruebalo: "declara una variable meldung con el nombre de tu ciudad y muéstrala con melden."
---

Junior tiene cuatro tipos de datos. Una variable se declara con `wert`, seguida del tipo, el nombre y, si quieres, un valor inicial:

```
wert tipo nombre = valor;
```

| Tipo | Guarda | Ejemplos de valor |
|---|---|---|
| `pegel` | Números enteros o decimales | `20`, `1.75` |
| `meldung` | Texto | `#Ana#` |
| `schaltzustand` | Un estado: encendido o apagado | `an`, `aus` |
| `zeitpunkt` | Una hora del día, de 00:00 a 23:59 | `07:30` |

Cada variable conserva su tipo: si intentas guardar un texto en un `pegel`, el intérprete lo rechaza con un error semántico. También puedes declarar una variable sin valor (`wert pegel total;`) y asignárselo después, pero no usarla antes.

## Lo que verás en la consola

- Un `pegel` se muestra con decimal: `20` aparece como `20.0`. Desde 10 000 000 se muestra en notación científica: `39916800` aparece como `3.99168E7`.
- Un `schaltzustand` se muestra como `true` (si vale `an`) o `false` (si vale `aus`).

## Reglas de los nombres

Empiezan con una letra y pueden llevar letras, números y `_`, sin espacios ni acentos: `edad`, `nombreCompleto`, `nivel_2`. No pueden ser palabras reservadas como `haus` o `licht`.
