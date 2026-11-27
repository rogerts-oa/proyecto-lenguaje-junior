import { describe, expect, it } from "vitest";
import { clasificar } from "./lenguaje-junior";

describe("clasificar: un token aislado", () => {
  const casos: Array<[string, string]> = [
    ["haus", "keyword"],
    ["HAUS", "keyword"],
    ["regelkreis", "keyword"],
    ["beiEreignis", "keyword"],
    ["BEIEREIGNIS", "keyword"],
    ["pegel", "typeName"],
    ["zeitpunkt", "typeName"],
    ["licht", "atom"],
    ["bewegung", "atom"],
    ["an", "bool"],
    ["aus", "bool"],
    ["&", "brace"],
    ["~", "brace"],
    ["^", "brace"],
    ["&&", "operator"],
    ["||", "operator"],
    ["==", "operator"],
    ["<=", "operator"],
    ["#Hola Welt#", "string"],
    ["#a\\#b#", "string"],
    ["18.5", "number"],
    ["22:30", "number"],
    ["// comentario", "comment"],
    ["hauptLicht", "variableName"],
    ["einschaltenX", "variableName"],
    ["anzahl", "variableName"],
  ];

  it.each(casos)("%s → %s", (texto, tipo) => {
    expect(clasificar(texto)).toEqual([[texto, tipo]]);
  });
});

describe("clasificar: secuencias", () => {
  it("distingue el bloque & del operador && en la misma línea", () => {
    expect(clasificar("lage ~a && b~ &")).toEqual([
      ["lage", "keyword"],
      ["~", "brace"],
      ["a", "variableName"],
      ["&&", "operator"],
      ["b", "variableName"],
      ["~", "brace"],
      ["&", "brace"],
    ]);
  });

  it("mantiene el comentario de bloque abierto entre líneas", () => {
    expect(clasificar("/* uno\ndos */ melden")).toEqual([
      ["/* uno", "comment"],
      ["dos */", "comment"],
      ["melden", "keyword"],
    ]);
  });

  it("no corta un texto con acentos y espacios", () => {
    expect(clasificar("melden #Término: ñ#;")).toEqual([
      ["melden", "keyword"],
      ["#Término: ñ#", "string"],
      [";", "punctuation"],
    ]);
  });
});
