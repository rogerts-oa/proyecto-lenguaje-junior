import { ejecutarCodigo, type ResultadoEjecucion } from "./api";
import type { EditorJunior } from "./crear-editor";
import { crearEjecutor } from "./ejecucion";
import type { VistaConsola } from "./vista-consola";

export interface OpcionesSesion {
  editor: EditorJunior;
  consola: VistaConsola;
  /** Se llama cuando la ejecución terminó y la consola ya muestra el resultado. */
  alTerminar?: () => void;
}

/**
 * Une un editor con su consola: envía el código al intérprete, una sola ejecución a la vez,
 * y siempre termina en un estado final aunque falle algo inesperado.
 */
export function crearSesionDeEjecucion({ editor, consola, alTerminar }: OpcionesSesion): () => void {
  const correr = crearEjecutor(async (codigo) => {
    consola.ponerEstado("ejecutando");
    editor.limpiarError();

    const mostrar = (resultado: ResultadoEjecucion) => {
      const modelo = consola.mostrarResultado(resultado);
      // Si el código cambió mientras corría, la posición ya no corresponde: solo se muestra en la consola.
      if (resultado.error && modelo.error && editor.codigo() === codigo) {
        editor.marcarError(resultado.error, modelo.error.etiqueta);
      }
    };

    let resultado: ResultadoEjecucion;
    try {
      resultado = await ejecutarCodigo(codigo);
      mostrar(resultado);
    } catch (causa) {
      // Ninguna falla inesperada (al pedir o al dibujar) puede dejar la página en "Ejecutando…".
      resultado = {
        exito: false,
        salida: [],
        error: {
          tipo: "EJECUCION",
          linea: null,
          columna: null,
          mensaje: `La página no pudo mostrar el resultado (${String(causa)}). Vuelve a intentar.`,
        },
        salidaTruncada: false,
        duracionMs: 0,
      };
      mostrar(resultado);
    }
    alTerminar?.();
    return resultado;
  });

  return () => void correr(editor.codigo());
}
