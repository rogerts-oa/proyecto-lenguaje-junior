---
titulo: Habitaciones, dispositivos y eventos
orden: 8
resumen: "Lo propio de Junior: organizar una casa en habitaciones, controlar dispositivos y responder a eventos."
ejemplo: dispositivos-y-eventos
pruebalo: "agrega una habitación recamara con un dispositivo aire de tipo klima y enciéndelo con einschalten."
---

Junior nació para describir casas inteligentes. No controla dispositivos reales, pero el intérprete revisa que todo lo que escribes tenga sentido: que la habitación exista, que el dispositivo esté en ella y que el evento corresponda a su tipo.

## Habitaciones y dispositivos

```
zimmer nombre &
    geraet nombre : categoría;
&
```

Las categorías son `licht` (luz), `sensor`, `klima` (clima), `tuer` (puerta), `alarm` (alarma) y `haushaltsgeraet` (electrodoméstico). Un dispositivo se nombra con su habitación: `sala.lampara`.

## Encender y apagar

`einschalten` enciende y `ausschalten` apaga. Entre `^ … ^` actúas sobre varios a la vez: `ausschalten ^sala.lampara, cocina.foco^;`. Estas instrucciones no imprimen nada; el intérprete solo verifica que los dispositivos existan.

## Eventos

`beiEreignis` describe qué hacer cuando algo ocurre:

| Evento | Dispositivo |
|---|---|
| `bewegung` (movimiento) | `sensor` |
| `geoeffnet`, `geschlossen` (abierta, cerrada) | `tuer` |
| `warnung` (alerta) | `alarm` o `sensor` |
| `temperatur`, con comparación opcional: `>= 20` | `klima` o `sensor` |

Para una hora exacta se usa el reloj: `beiEreignis uhr.zeit == 22:30`, siempre con una hora escrita, no con una variable. En esta versión, el intérprete ejecuta el bloque de cada evento una vez, en el orden en que aparece, para que veas qué haría tu automatización.
