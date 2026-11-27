import type { Text } from "@codemirror/state";
import type { TipoError } from "./api";

const ETIQUETAS: Record<TipoError, string> = {
  LEXICO: "Error léxico",
  SINTACTICO: "Error sintáctico",
  SEMANTICO: "Error semántico",
  EJECUCION: "Error de ejecución",
  TIEMPO_AGOTADO: "Tiempo agotado",
  SOLICITUD_INVALIDA: "Solicitud inválida",
  SIN_CONEXION: "Sin conexión",
};

export function etiquetaDeError(tipo: TipoError): string {
  return ETIQUETAS[tipo];
}

const CARACTER_DE_PALABRA = /[A-Za-z0-9_]/;

/**
 * Convierte la línea y columna del intérprete (ambas desde 1) en un rango del
 * documento del editor. Cubre la palabra completa cuando la posición cae en un
 * identificador y, si no, un solo carácter. Las posiciones fuera del texto
 * (errores en <EOF>) se limitan al final de la línea o del documento.
 */
export function rangoDelError(
  doc: Text,
  linea: number | null,
  columna: number | null,
): { desde: number; hasta: number } | null {
  if (linea === null || columna === null) return null;
  if (linea > doc.lines) return { desde: doc.length, hasta: doc.length };

  const renglon = doc.line(Math.max(1, linea));
  const indice = Math.min(Math.max(0, columna - 1), renglon.length);
  const desde = renglon.from + indice;
  if (indice === renglon.length) return { desde, hasta: desde };

  let fin = indice + 1;
  if (CARACTER_DE_PALABRA.test(renglon.text[indice])) {
    while (fin < renglon.length && CARACTER_DE_PALABRA.test(renglon.text[fin])) fin++;
  }
  return { desde, hasta: renglon.from + fin };
}
