import type { ResultadoEjecucion } from "./api";

export type EstadoConsola = "inactiva" | "ejecutando" | "exito" | "error";

export interface ControlesDeEjecucion {
  /** El botón Ejecutar no acepta clics, pero conserva el foco de teclado (aria-disabled). */
  ejecutarOcupado: boolean;
  etiquetaEjecutar: string;
  /** Limpiar la consola a mitad de una ejecución dejaría llegar un resultado viejo después. */
  limpiarConsolaDeshabilitado: boolean;
}

export function controlesDeEjecucion(estado: EstadoConsola): ControlesDeEjecucion {
  const ejecutando = estado === "ejecutando";
  return {
    ejecutarOcupado: ejecutando,
    etiquetaEjecutar: ejecutando ? "Ejecutando…" : "Ejecutar",
    limpiarConsolaDeshabilitado: ejecutando,
  };
}

/**
 * Envuelve la función que ejecuta código para que solo haya una ejecución a la
 * vez: mientras una sigue en curso, las siguientes devuelven `null` sin enviarse.
 */
export function crearEjecutor(
  ejecutar: (codigo: string) => Promise<ResultadoEjecucion>,
): (codigo: string) => Promise<ResultadoEjecucion | null> {
  let enCurso = false;
  return async (codigo) => {
    if (enCurso) return null;
    enCurso = true;
    try {
      return await ejecutar(codigo);
    } finally {
      enCurso = false;
    }
  };
}
