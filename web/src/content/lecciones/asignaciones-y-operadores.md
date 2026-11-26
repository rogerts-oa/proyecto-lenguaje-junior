---
titulo: Asignaciones y operadores
orden: 3
resumen: "Cambiar el valor de una variable con setzen y calcular con + - * /, también para unir textos."
ejemplo: asignaciones-y-operadores
pruebalo: "cambia la base y la altura del triángulo y comprueba el nuevo resultado."
---

`wert` crea una variable; para cambiar su valor después se usa `setzen`:

```
setzen nombre = expresión;
```

Usar `setzen` con una variable que no declaraste antes es un error semántico.

## Operadores aritméticos

| Operador | Operación |
|---|---|
| `+` | Suma |
| `-` | Resta |
| `*` | Multiplicación |
| `/` | División |

Trabajan con valores `pegel` y el resultado siempre es decimal. Dividir entre cero detiene el programa con un error semántico. Junior no tiene operador de residuo (`%`).

## Unir textos

Si uno de los lados de `+` es un texto, el resultado es un texto con ambos valores unidos. Así combinas mensajes con números: `#Área: # + area` muestra `Área: 20.0`.

Una variable también puede usarse en su propio cálculo: `setzen base = base + 1;` toma el valor actual, le suma uno y lo guarda.
