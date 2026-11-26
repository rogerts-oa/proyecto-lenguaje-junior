---
titulo: Expresiones aritméticas y lógicas
orden: 4
resumen: "En qué orden se calculan las operaciones, cómo agrupar con ~ y cómo comparar y combinar condiciones."
ejemplo: expresiones
pruebalo: "cambia la calificación a 95 y observa qué resultados cambian y por qué."
---

## Orden de las operaciones

Junior calcula primero lo agrupado entre `~ … ~`, después `*` y `/`, y al final `+` y `-`. Por eso `10 + 5 * 2` vale `20.0` y `~10 + 5~ * 2` vale `30.0`. Con la misma prioridad, se calcula de izquierda a derecha.

## Comparaciones

| Operador | Significa |
|---|---|
| `==`, `!=` | Igual, distinto |
| `>`, `<` | Mayor, menor |
| `>=`, `<=` | Mayor o igual, menor o igual |

Una comparación da un `schaltzustand`: `true` o `false`. `>`, `<`, `>=` y `<=` comparan dos `pegel` o dos horas `zeitpunkt`; `==` y `!=` comparan dos valores del mismo tipo.

## Operadores lógicos

| Operador | Significa |
|---|---|
| `&&` | y |
| `\|\|` | o |
| `!` | no |

Combinan valores `schaltzustand`. `&&` se calcula antes que `||`, y las comparaciones antes que ambos. No confundas `&&` (y lógico) con `&` (bloque): el intérprete los distingue porque `&&` lleva los dos símbolos juntos.
