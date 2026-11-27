import { describe, expect, it } from "vitest";
import { ENLACES, esPaginaActual } from "./navegacion";

describe("esPaginaActual", () => {
  it("marca Inicio solo en la raíz", () => {
    expect(esPaginaActual("/", "/")).toBe(true);
    expect(esPaginaActual("/editor", "/")).toBe(false);
  });

  it("marca una sección con o sin diagonal final y en sus subpáginas", () => {
    expect(esPaginaActual("/tutorial/", "/tutorial")).toBe(true);
    expect(esPaginaActual("/tutorial/variables", "/tutorial")).toBe(true);
  });

  it("no marca secciones distintas", () => {
    expect(esPaginaActual("/editor", "/tutorial")).toBe(false);
  });
});

describe("ENLACES", () => {
  it("ofrece Inicio, Tutorial y Editor en ese orden", () => {
    expect(ENLACES.map((e) => e.texto)).toEqual(["Inicio", "Tutorial", "Editor"]);
    expect(ENLACES.map((e) => e.href)).toEqual(["/", "/tutorial", "/editor"]);
  });
});
