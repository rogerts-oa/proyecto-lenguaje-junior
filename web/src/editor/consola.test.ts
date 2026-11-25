import { describe, expect, it } from "vitest";
import type { ResultadoEjecucion } from "./api";
import { modeloDeConsola } from "./consola";

function resultado(parcial: Partial<ResultadoEjecucion>): ResultadoEjecucion {
  return { exito: true, salida: [], error: null, salidaTruncada: false, duracionMs: 95, ...parcial };
}

describe("modeloDeConsola", () => {
  it("muestra las líneas del intérprete tal cual y la duración", () => {
    const modelo = modeloDeConsola(
      resultado({ salida: ["Programa Junior: #Fibonacci#", "Notificación: 0.0"] }),
    );

    expect(modelo.lineas).toEqual(["Programa Junior: #Fibonacci#", "Notificación: 0.0"]);
    expect(modelo.error).toBeNull();
    expect(modelo.pie).toBe("Terminó en 95 ms");
  });

  it("describe un error con su etiqueta, ubicación y el mensaje exacto del intérprete", () => {
    const modelo = modeloDeConsola(
      resultado({
        exito: false,
        salida: ["Programa Junior: #P#"],
        error: {
          tipo: "SEMANTICO",
          linea: 3,
          columna: 10,
          mensaje: "Error semántico (línea 3, columna 10): división entre cero",
        },
      }),
    );

    expect(modelo.lineas).toEqual(["Programa Junior: #P#"]);
    expect(modelo.error).toEqual({
      etiqueta: "Error semántico",
      ubicacion: "Línea 3, columna 10",
      mensaje: "Error semántico (línea 3, columna 10): división entre cero",
      linea: 3,
    });
  });

  it("no inventa una ubicación cuando el error no la tiene", () => {
    const modelo = modeloDeConsola(
      resultado({
        exito: false,
        error: { tipo: "TIEMPO_AGOTADO", linea: null, columna: null, mensaje: "El programa superó el tiempo límite." },
      }),
    );

    expect(modelo.error?.etiqueta).toBe("Tiempo agotado");
    expect(modelo.error?.ubicacion).toBeNull();
    expect(modelo.error?.linea).toBeNull();
  });

  it("conserva una salida larga y avisa cuando la API la recortó", () => {
    const salida = Array.from({ length: 1000 }, (_, i) => `Notificación: ${i}.0`);

    const modelo = modeloDeConsola(resultado({ salida, salidaTruncada: true }));

    expect(modelo.lineas).toHaveLength(1000);
    expect(modelo.pie).toContain("Terminó en 95 ms");
    expect(modelo.pie).toContain("Salida recortada");
  });

  it("no reporta duración cuando el programa ni siquiera llegó al intérprete", () => {
    const modelo = modeloDeConsola(
      resultado({
        exito: false,
        duracionMs: 0,
        error: { tipo: "SIN_CONEXION", linea: null, columna: null, mensaje: "No hay conexión con el intérprete." },
      }),
    );

    expect(modelo.pie).toBe("El programa no se ejecutó");
  });
});
