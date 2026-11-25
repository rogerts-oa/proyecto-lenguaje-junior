import {
  HighlightStyle,
  StreamLanguage,
  StringStream,
  syntaxHighlighting,
  type StreamParser,
} from "@codemirror/language";
import type { Extension } from "@codemirror/state";
import { tags as t } from "@lezer/highlight";

/*
 * Vocabulario tomado de interprete/src/main/antlr4/com/example/Junior.g4.
 * La gramática acepta cada palabra en minúsculas tal cual y su alias en
 * MAYÚSCULAS; no acepta mezclas como "Haus".
 */
function conAlias(palabras: string[]): Set<string> {
  return new Set(palabras.flatMap((p) => [p, p.toUpperCase()]));
}

const PALABRAS_RESERVADAS = conAlias([
  "haus", "zimmer", "geraet", "wert", "setzen", "beiEreignis", "lage", "zweig",
  "ersatzweg", "regelkreis", "einschalten", "ausschalten", "melden",
]);
const TIPOS = conAlias(["pegel", "meldung", "schaltzustand", "zeitpunkt"]);
const ESTADOS = conAlias(["an", "aus"]);
const CATEGORIAS_Y_EVENTOS = conAlias([
  "licht", "sensor", "klima", "tuer", "alarm", "haushaltsgeraet", "uhr",
  "bewegung", "geoeffnet", "geschlossen", "warnung", "temperatur", "zeit",
]);

export interface EstadoJunior {
  enComentario: boolean;
}

function cerrarComentario(stream: StringStream, estado: EstadoJunior): void {
  if (stream.skipTo("*/")) {
    stream.pos += 2;
    estado.enComentario = false;
  } else {
    stream.skipToEnd();
  }
}

/** Texto delimitado por #; admite escapes con barra invertida (\#, \\, \n...). */
function leerTexto(stream: StringStream): void {
  stream.next();
  let escapado = false;
  while (!stream.eol()) {
    const caracter = stream.next();
    if (escapado) {
      escapado = false;
    } else if (caracter === "\\") {
      escapado = true;
    } else if (caracter === "#") {
      return;
    }
  }
}

const analizador: StreamParser<EstadoJunior> = {
  name: "junior",
  startState: () => ({ enComentario: false }),
  copyState: (estado) => ({ ...estado }),
  token(stream, estado) {
    if (estado.enComentario) {
      cerrarComentario(stream, estado);
      return "comment";
    }
    if (stream.eatSpace()) return null;

    if (stream.match("//")) {
      stream.skipToEnd();
      return "comment";
    }
    if (stream.match("/*")) {
      estado.enComentario = true;
      cerrarComentario(stream, estado);
      return "comment";
    }
    if (stream.peek() === "#") {
      leerTexto(stream);
      return "string";
    }
    // La hora va antes que el número: "22:30" es un solo valor zeitpunkt.
    if (stream.match(/^(?:[01]\d|2[0-3]):[0-5]\d/)) return "number";
    if (stream.match(/^\d+(?:\.\d+)?/)) return "number";

    if (stream.match(/^[a-zA-Z][a-zA-Z0-9_]*/)) {
      const palabra = stream.current();
      if (PALABRAS_RESERVADAS.has(palabra)) return "keyword";
      if (TIPOS.has(palabra)) return "typeName";
      if (ESTADOS.has(palabra)) return "bool";
      if (CATEGORIAS_Y_EVENTOS.has(palabra)) return "atom";
      return "variableName";
    }

    // && y || antes que & (bloque): el lexer de Junior elige la coincidencia más larga.
    if (stream.match("&&") || stream.match("||") || stream.match(/^[=!<>]=/)) return "operator";

    const caracter = stream.next();
    if (caracter === "&" || caracter === "~" || caracter === "^") return "brace";
    if (caracter !== undefined && "+-*/=<>!".includes(caracter)) return "operator";
    if (caracter !== undefined && ";:.,".includes(caracter)) return "punctuation";
    return null;
  },
  languageData: {
    commentTokens: { line: "//", block: { open: "/*", close: "*/" } },
  },
};

export const junior = StreamLanguage.define(analizador);

/** Colores verificados con contraste AA sobre blanco (ver docs/superpowers/specs). */
export const resaltadoJunior: Extension = syntaxHighlighting(
  HighlightStyle.define([
    { tag: t.keyword, color: "#6b3f8a", fontWeight: "600" },
    { tag: t.typeName, color: "#2f5f7f", fontWeight: "500" },
    { tag: [t.atom, t.bool], color: "#8c3a62" },
    { tag: t.brace, color: "#a3346f", fontWeight: "700" },
    { tag: t.string, color: "#2e7d4f" },
    { tag: t.number, color: "#9a4a1c" },
    { tag: t.comment, color: "#75707d", fontStyle: "italic" },
    { tag: [t.operator, t.punctuation], color: "#5e5a66" },
    { tag: t.variableName, color: "#1f1d24" },
  ]),
);

/** Recorre el código con el mismo analizador del editor; devuelve los tokens no vacíos. */
export function clasificar(codigo: string): Array<[string, string | null]> {
  const estado = analizador.startState!(2);
  const tokens: Array<[string, string | null]> = [];
  for (const linea of codigo.split("\n")) {
    const stream = new StringStream(linea, 4, 2);
    while (!stream.eol()) {
      const tipo = analizador.token(stream, estado);
      if (stream.pos === stream.start) stream.next();
      const texto = stream.current();
      if (tipo !== null || texto.trim() !== "") tokens.push([texto, tipo]);
      stream.start = stream.pos;
    }
  }
  return tokens;
}
