---
titulo: Estructuras de decisión
orden: 5
resumen: "Elegir entre tres caminos con lage, zweig y ersatzweg."
ejemplo: decisiones
pruebalo: "cambia la calificación a 75 y luego a 40 para recorrer los tres caminos."
---

Junior decide con una estructura de tres caminos, el equivalente a `if`, `else if` y `else`:

```
lage ~condición 1~ &
    instrucciones;
&
zweig ~condición 2~ &
    instrucciones;
&
ersatzweg &
    instrucciones;
&
```

- **`lage`** (situación): se ejecuta si la primera condición es verdadera.
- **`zweig`** (rama): se revisa solo si la primera fue falsa.
- **`ersatzweg`** (camino de respaldo): se ejecuta si ninguna condición se cumplió.

Solo se ejecuta uno de los tres bloques. Cada condición debe dar `true` o `false`: si al revisarla da un número, el intérprete marca un error semántico. La condición de `zweig` solo se revisa cuando la de `lage` fue falsa.

## Los tres caminos son obligatorios

En Junior, `lage` siempre va acompañado de `zweig` y `ersatzweg`. Si solo necesitas dos caminos, deja el `zweig` con una condición falsa y el bloque vacío:

```
lage ~edad >= 18~ &
    melden #Mayor de edad#;
&
zweig ~aus~ & &
ersatzweg &
    melden #Menor de edad#;
&
```

Las decisiones pueden ir dentro de un ciclo o de otra decisión.
