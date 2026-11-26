---
titulo: Estructuras de repetición
orden: 6
resumen: "Repetir instrucciones mientras se cumpla una condición con regelkreis."
ejemplo: ciclos
pruebalo: "calcula el factorial de 6 cambiando el valor inicial de n."
---

`regelkreis` (circuito de control) repite un bloque mientras su condición sea verdadera, como un `while`:

```
regelkreis ~condición~ &
    instrucciones;
&
```

La condición se revisa antes de cada vuelta. Si es falsa desde el principio, el bloque no se ejecuta ni una vez.

## Contadores

Junior no tiene `for`: un contador con `regelkreis` hace el mismo trabajo. Declara el contador antes del ciclo, revísalo en la condición y cámbialo dentro del bloque con `setzen`:

```
wert pegel i = 1;
regelkreis ~i <= 5~ &
    melden i;
    setzen i = i + 1;
&
```

## Ciclos que no terminan

Si nada dentro del bloque acerca la condición a falsa, el ciclo no termina. El intérprete detiene un `regelkreis` después de 100 000 vueltas con un error semántico, y la plataforma detiene cualquier programa que tarde más de 5 segundos con el aviso «Tiempo agotado».
