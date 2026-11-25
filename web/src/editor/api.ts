/** Tipos de error de la API (ver README); SIN_CONEXION solo existe en el frontend. */
export type TipoError =
  | "LEXICO"
  | "SINTACTICO"
  | "SEMANTICO"
  | "EJECUCION"
  | "TIEMPO_AGOTADO"
  | "SOLICITUD_INVALIDA"
  | "SIN_CONEXION";

export interface ErrorJunior {
  tipo: TipoError;
  linea: number | null;
  columna: number | null;
  mensaje: string;
}

/** Respuesta JSON de POST /api/ejecutar. */
export interface ResultadoEjecucion {
  exito: boolean;
  salida: string[];
  error: ErrorJunior | null;
  salidaTruncada: boolean;
  duracionMs: number;
}

export const URL_API_POR_DEFECTO = "http://localhost:8080";

export interface OpcionesEjecucion {
  url?: string;
  fetch?: typeof fetch;
}

function fallo(tipo: TipoError, mensaje: string): ResultadoEjecucion {
  return {
    exito: false,
    salida: [],
    error: { tipo, linea: null, columna: null, mensaje },
    salidaTruncada: false,
    duracionMs: 0,
  };
}

/**
 * Envía el código al intérprete real a través de la API. Nunca rechaza:
 * los problemas de red o de la API también llegan como un ResultadoEjecucion.
 */
export async function ejecutarCodigo(codigo: string, opciones: OpcionesEjecucion = {}): Promise<ResultadoEjecucion> {
  const base = (opciones.url ?? import.meta.env.PUBLIC_API_URL ?? URL_API_POR_DEFECTO).replace(/\/+$/, "");
  const hacerPeticion = opciones.fetch ?? fetch;

  let respuesta: Response;
  try {
    respuesta = await hacerPeticion(`${base}/api/ejecutar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ codigo }),
    });
  } catch {
    return fallo(
      "SIN_CONEXION",
      "No hay conexión con el intérprete. Inicia la API con mvn -f api/pom.xml spring-boot:run y vuelve a intentar.",
    );
  }

  try {
    return (await respuesta.json()) as ResultadoEjecucion;
  } catch {
    return fallo("EJECUCION", `La API respondió con un error inesperado (HTTP ${respuesta.status}).`);
  }
}
