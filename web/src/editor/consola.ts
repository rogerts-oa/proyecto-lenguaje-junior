import type { ResultadoEjecucion, TipoError } from "./api";
import { etiquetaDeError } from "./errores";

export interface ErrorEnConsola {
  etiqueta: string;
  ubicacion: string | null;
  mensaje: string;
  linea: number | null;
}

export interface ModeloDeConsola {
  lineas: string[];
  error: ErrorEnConsola | null;
  pie: string;
}

/** Errores en los que el programa nunca llegó a ejecutarse en el intérprete. */
const SIN_EJECUCION: ReadonlySet<TipoError> = new Set(["SIN_CONEXION", "SOLICITUD_INVALIDA"]);

/** Traduce la respuesta de la API a lo que muestra la consola. Las líneas se conservan tal cual. */
export function modeloDeConsola(r: ResultadoEjecucion): ModeloDeConsola {
  const error = r.error
    ? {
        etiqueta: etiquetaDeError(r.error.tipo),
        ubicacion:
          r.error.linea !== null && r.error.columna !== null
            ? `Línea ${r.error.linea}, columna ${r.error.columna}`
            : null,
        mensaje: r.error.mensaje,
        linea: r.error.linea,
      }
    : null;

  let pie: string;
  if (r.error && SIN_EJECUCION.has(r.error.tipo)) {
    pie = "El programa no se ejecutó";
  } else {
    pie = `Terminó en ${r.duracionMs} ms`;
    if (r.salidaTruncada) pie += " · Salida recortada al límite de la API";
  }

  return { lineas: r.salida, error, pie };
}
