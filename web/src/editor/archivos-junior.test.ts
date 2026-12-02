import { describe, expect, it } from "vitest";
import { leerArchivoJunior } from "./archivos-junior";

describe("importación de archivos Junior", () => {
  it("conserva el código UTF-8 de un archivo .jr", async () => {
    const codigo = "haus #Prueba# & melden #¡Hola!#; &";
    expect(await leerArchivoJunior(new File([codigo], "prueba.jr"))).toBe(codigo);
  });

  it("rechaza otra extensión, UTF-8 inválido y archivos demasiado grandes", async () => {
    await expect(leerArchivoJunior(new File(["código"], "prueba.txt"))).rejects.toThrow(".jr");
    await expect(leerArchivoJunior(new File([new Uint8Array([255])], "prueba.jr"))).rejects.toThrow("UTF-8");
    await expect(leerArchivoJunior(new File([new Uint8Array(102401)], "prueba.jr"))).rejects.toThrow("100 KB");
  });
});
