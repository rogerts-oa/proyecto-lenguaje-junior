import type { ResultadoEjecucion } from "./api";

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
