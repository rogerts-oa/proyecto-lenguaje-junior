import { describe, expect, it } from "vitest";
import { ejecutarCodigo, type ResultadoEjecucion } from "./api";

interface Llamada {
  url: string;
  init: RequestInit | undefined;
}

function fetchQueResponde(estado: number, cuerpo: string, llamadas: Llamada[] = []): typeof fetch {
  return (async (url: string | URL | Request, init?: RequestInit) => {
    llamadas.push({ url: String(url), init });
    return new Response(cuerpo, { status: estado, headers: { "Content-Type": "application/json" } });
  }) as typeof fetch;
}

const exitoso: ResultadoEjecucion = {
  exito: true,
  salida: ["Programa Junior: #Web#", "Notificación: 2.0"],
  error: null,
  salidaTruncada: false,
  duracionMs: 95,
};

describe("ejecutarCodigo", () => {
  it("envía el código por POST a la API local y devuelve su respuesta tal cual", async () => {
    const llamadas: Llamada[] = [];

    const resultado = await ejecutarCodigo("haus #Web# & melden 1 + 1; &", {
      fetch: fetchQueResponde(200, JSON.stringify(exitoso), llamadas),
    });

    expect(resultado).toEqual(exitoso);
    expect(llamadas).toHaveLength(1);
    expect(llamadas[0].url).toBe("http://localhost:8080/api/ejecutar");
    expect(llamadas[0].init?.method).toBe("POST");
    expect(new Headers(llamadas[0].init?.headers).get("Content-Type")).toBe("application/json");
    expect(JSON.parse(String(llamadas[0].init?.body))).toEqual({ codigo: "haus #Web# & melden 1 + 1; &" });
  });

  it("devuelve el cuerpo de una respuesta 400 de la API", async () => {
    const cuerpo = {
      exito: false,
      salida: [],
      error: { tipo: "SOLICITUD_INVALIDA", linea: null, columna: null, mensaje: "Falta el campo 'codigo'." },
      salidaTruncada: false,
      duracionMs: 0,
    };

    const resultado = await ejecutarCodigo("", { fetch: fetchQueResponde(400, JSON.stringify(cuerpo)) });

    expect(resultado.error?.tipo).toBe("SOLICITUD_INVALIDA");
  });

  it("explica cómo iniciar la API cuando no hay conexión", async () => {
    const fetchCaido = (async () => {
      throw new TypeError("Failed to fetch");
    }) as typeof fetch;

    const resultado = await ejecutarCodigo("haus #P# & &", { fetch: fetchCaido });

    expect(resultado.exito).toBe(false);
    expect(resultado.salida).toEqual([]);
    expect(resultado.error?.tipo).toBe("SIN_CONEXION");
    expect(resultado.error?.mensaje).toContain("mvn -f api/pom.xml spring-boot:run");
  });

  it("no acepta un JSON con otra forma, como el error por defecto de Spring", async () => {
    const errorDeSpring = JSON.stringify({
      timestamp: "2026-11-25T20:00:00.000+00:00",
      status: 404,
      error: "Not Found",
      path: "/api/api/ejecutar",
    });

    const resultado = await ejecutarCodigo("haus #P# & &", { fetch: fetchQueResponde(404, errorDeSpring) });

    expect(resultado.exito).toBe(false);
    expect(resultado.salida).toEqual([]);
    expect(resultado.error?.tipo).toBe("EJECUCION");
    expect(resultado.error?.mensaje).toContain("HTTP 404");
  });

  it("no acepta un cuerpo null", async () => {
    const resultado = await ejecutarCodigo("haus #P# & &", { fetch: fetchQueResponde(200, "null") });

    expect(resultado.error?.tipo).toBe("EJECUCION");
    expect(resultado.error?.mensaje).toContain("HTTP 200");
  });

  it("con la API en línea, sin conexión no pide iniciarla en local", async () => {
    const fetchCaido = (async () => {
      throw new TypeError("Failed to fetch");
    }) as typeof fetch;

    const resultado = await ejecutarCodigo("haus #P# & &", {
      url: "https://junior-api.onrender.com",
      fetch: fetchCaido,
    });

    expect(resultado.error?.tipo).toBe("SIN_CONEXION");
    expect(resultado.error?.mensaje).not.toContain("mvn");
    expect(resultado.error?.mensaje).toContain("en línea");
  });

  it("reporta una respuesta que no es JSON como error de ejecución con su código HTTP", async () => {
    const resultado = await ejecutarCodigo("haus #P# & &", {
      fetch: fetchQueResponde(500, "<html>Internal Server Error</html>"),
    });

    expect(resultado.exito).toBe(false);
    expect(resultado.error?.tipo).toBe("EJECUCION");
    expect(resultado.error?.mensaje).toContain("HTTP 500");
  });
});
