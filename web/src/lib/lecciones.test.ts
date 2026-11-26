import { describe, expect, it } from "vitest";
import { ordenar, vecinas } from "./lecciones";

const lecciones = [
  { id: "ciclos", orden: 6 },
  { id: "sintaxis-basica", orden: 1 },
  { id: "tipos-de-datos", orden: 2 },
];

describe("ordenar", () => {
  it("ordena las lecciones por su número de orden sin modificar la lista original", () => {
    const ordenadas = ordenar(lecciones);

    expect(ordenadas.map((l) => l.id)).toEqual(["sintaxis-basica", "tipos-de-datos", "ciclos"]);
    expect(lecciones[0].id).toBe("ciclos");
  });
});

describe("vecinas", () => {
  const ordenadas = ordenar(lecciones);

  it("la primera lección no tiene anterior", () => {
    expect(vecinas(ordenadas, "sintaxis-basica")).toEqual({
      anterior: null,
      siguiente: { id: "tipos-de-datos", orden: 2 },
    });
  });

  it("una lección intermedia tiene anterior y siguiente", () => {
    expect(vecinas(ordenadas, "tipos-de-datos")).toEqual({
      anterior: { id: "sintaxis-basica", orden: 1 },
      siguiente: { id: "ciclos", orden: 6 },
    });
  });

  it("la última lección no tiene siguiente", () => {
    expect(vecinas(ordenadas, "ciclos").siguiente).toBeNull();
  });

  it("una lección que no existe no tiene vecinas", () => {
    expect(vecinas(ordenadas, "no-existe")).toEqual({ anterior: null, siguiente: null });
  });
});
