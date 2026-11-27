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

const MENSAJE_SIN_API_LOCAL =
  "No hay conexión con el intérprete. Inicia la API con mvn -f api/pom.xml spring-boot:run y vuelve a intentar.";
const MENSAJE_SIN_API_EN_LINEA =
  "No hay conexión con el intérprete en línea. Puede estar despertando: espera unos segundos y vuelve a intentar.";

/** true cuando la API configurada no es local (por ejemplo, el intérprete desplegado en Render). */
export function apiEnLinea(): boolean {
  return !esLocal(import.meta.env.PUBLIC_API_URL ?? URL_API_POR_DEFECTO);
}

function esLocal(base: string): boolean {
  try {
    const { hostname } = new URL(base);
    return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
  } catch {
    return true;
  }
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
    return fallo("SIN_CONEXION", esLocal(base) ? MENSAJE_SIN_API_LOCAL : MENSAJE_SIN_API_EN_LINEA);
  }

  let cuerpo: unknown;
  try {
    cuerpo = await respuesta.json();
  } catch {
    cuerpo = undefined;
  }
  if (!esResultadoEjecucion(cuerpo)) {
    return fallo("EJECUCION", `La API respondió con un error inesperado (HTTP ${respuesta.status}).`);
  }
  return cuerpo;
}

const TIPOS_DE_ERROR: ReadonlySet<string> = new Set<TipoError>([
  "LEXICO", "SINTACTICO", "SEMANTICO", "EJECUCION", "TIEMPO_AGOTADO", "SOLICITUD_INVALIDA", "SIN_CONEXION",
]);

const esNumeroONulo = (valor: unknown) => valor === null || typeof valor === "number";

function esErrorJunior(valor: unknown): valor is ErrorJunior {
  if (typeof valor !== "object" || valor === null) return false;
  const e = valor as Record<string, unknown>;
  return (
    typeof e.tipo === "string" && TIPOS_DE_ERROR.has(e.tipo) &&
    esNumeroONulo(e.linea) && esNumeroONulo(e.columna) && typeof e.mensaje === "string"
  );
}

/** Solo se acepta una respuesta con la forma exacta de la API; cualquier otra se trata como fallo. */
function esResultadoEjecucion(valor: unknown): valor is ResultadoEjecucion {
  if (typeof valor !== "object" || valor === null) return false;
  const r = valor as Record<string, unknown>;
  return (
    typeof r.exito === "boolean" &&
    Array.isArray(r.salida) && r.salida.every((linea) => typeof linea === "string") &&
    (r.error === null || esErrorJunior(r.error)) &&
    typeof r.salidaTruncada === "boolean" &&
    typeof r.duracionMs === "number"
  );
}
