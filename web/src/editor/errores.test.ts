import { Text } from "@codemirror/state";
import { describe, expect, it } from "vitest";
import { etiquetaDeError, rangoDelError } from "./errores";

describe("etiquetaDeError", () => {
  it.each([
    ["LEXICO", "Error léxico"],
    ["SINTACTICO", "Error sintáctico"],
    ["SEMANTICO", "Error semántico"],
    ["EJECUCION", "Error de ejecución"],
    ["TIEMPO_AGOTADO", "Tiempo agotado"],
    ["SOLICITUD_INVALIDA", "Solicitud inválida"],
    ["SIN_CONEXION", "Sin conexión"],
  ] as const)("%s → %s", (tipo, etiqueta) => {
    expect(etiquetaDeError(tipo)).toBe(etiqueta);
  });
});

describe("rangoDelError", () => {
  // Línea 1: "haus #P# &" (0–10) · línea 2: "  melden 1 / 0;" (11–26) · línea 3: "&" (27–28)
  const doc = Text.of(["haus #P# &", "  melden 1 / 0;", "&"]);

  it("marca el carácter que reporta el intérprete (línea y columna desde 1)", () => {
    expect(rangoDelError(doc, 2, 10)).toEqual({ desde: 20, hasta: 21 });
  });

  it("marca la palabra completa cuando la columna cae en un identificador", () => {
    expect(rangoDelError(doc, 2, 3)).toEqual({ desde: 13, hasta: 19 });
  });

  it("limita una columna más allá del final de la línea", () => {
    expect(rangoDelError(doc, 2, 40)).toEqual({ desde: 26, hasta: 26 });
  });

  it("marca el final del documento para un error en <EOF> fuera del texto", () => {
    expect(rangoDelError(doc, 5, 1)).toEqual({ desde: 28, hasta: 28 });
  });

  it("no marca nada cuando el error no tiene posición", () => {
    expect(rangoDelError(doc, null, null)).toBeNull();
    expect(rangoDelError(doc, 2, null)).toBeNull();
  });
});
