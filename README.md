# Plataforma de Aprendizaje — Lenguaje Junior

Plataforma web para dar a conocer, aprender y ejecutar programas escritos en **Junior**,
un lenguaje de programación para automatización de casas inteligentes, con palabras
reservadas en alemán, desarrollado con ANTLR4 y el patrón Visitor en Java.

Proyecto 2 (T4) de la asignatura **Lenguajes y Autómatas II**.

## Módulos

1. **Landing page**: presentación del lenguaje.
2. **Tutorial interactivo**: sintaxis, tipos, operadores, decisiones, ciclos y E/S.
3. **Editor en línea**: escritura y ejecución real de programas Junior contra el intérprete Java.

## Flujo de ramas

| Rama        | Propósito                                            |
|-------------|------------------------------------------------------|
| `main`      | Producción. Solo recibe merges desde `develop`.      |
| `develop`   | Rama base de integración.                            |
| `feature/*` | Una rama por funcionalidad, creada desde `develop`.  |

> La arquitectura, las instrucciones de instalación y ejecución local, y las
> modificaciones de integración del intérprete se documentarán conforme avance el proyecto.
