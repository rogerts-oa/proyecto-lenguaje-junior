import { describe, expect, it } from "vitest";
import type { ResultadoEjecucion } from "./api";
import { controlesDeEjecucion, crearEjecutor } from "./ejecucion";

describe("controlesDeEjecucion", () => {
  it("mientras corre, Ejecutar queda ocupado y Limpiar consola deshabilitado", () => {
    expect(controlesDeEjecucion("ejecutando")).toEqual({
      ejecutarOcupado: true,
      etiquetaEjecutar: "Ejecutando…",
      limpiarConsolaDeshabilitado: true,
    });
  });

  it.each(["inactiva", "exito", "error"] as const)("en estado %s todo vuelve a estar disponible", (estado) => {
    expect(controlesDeEjecucion(estado)).toEqual({
      ejecutarOcupado: false,
      etiquetaEjecutar: "Ejecutar",
      limpiarConsolaDeshabilitado: false,
    });
  });
});

const listo: ResultadoEjecucion = { exito: true, salida: [], error: null, salidaTruncada: false, duracionMs: 1 };

describe("crearEjecutor", () => {
  it("ignora una segunda ejecución mientras la primera sigue en curso", async () => {
    let llamadas = 0;
    let terminar: (r: ResultadoEjecucion) => void = () => {};
    const ejecutar = crearEjecutor(() => {
      llamadas++;
      return new Promise((resolver) => {
        terminar = resolver;
      });
    });

    const primera = ejecutar("haus #A# & &");
    const segunda = await ejecutar("haus #B# & &");

    expect(segunda).toBeNull();
    expect(llamadas).toBe(1);

    terminar(listo);
    expect(await primera).toEqual(listo);

    const tercera = ejecutar("haus #C# & &");
    expect(llamadas).toBe(2);
    terminar(listo);
    expect(await tercera).toEqual(listo);
  });

  it("libera el turno aunque la ejecución falle", async () => {
    let llamadas = 0;
    const ejecutar = crearEjecutor(async () => {
      llamadas++;
      throw new Error("fallo inesperado");
    });

    await expect(ejecutar("x")).rejects.toThrow("fallo inesperado");
    await expect(ejecutar("x")).rejects.toThrow("fallo inesperado");
    expect(llamadas).toBe(2);
  });
});
